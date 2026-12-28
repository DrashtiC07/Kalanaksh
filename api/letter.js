import { createHash } from 'node:crypto'

import { guard, limitKey } from './_limits.js'

const store = guard + `
if ARGV[3]=='write' then
  if over(KEYS[4],3600,60,1) or over(KEYS[5],86400,350000,string.len(ARGV[4])+256) then return 'limited' end
  return redis.call('SET',KEYS[3],ARGV[5]..':'..ARGV[4],'NX','EX',31536000)
end
local data=redis.call('GET',KEYS[3])
if not data then return false end
if ARGV[3]=='revoke' then
  if string.sub(data,1,65)~=ARGV[5]..':' then return false end
  redis.call('DEL',KEYS[3])
  return 'OK'
end
if string.sub(data,65,65)==':' then return string.sub(data,66) end
return data`

export default async function letter(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).end()
  if (req.headers.origin !== 'https://' + req.headers.host ||
      req.headers['content-type'] !== 'application/json') return res.status(403).end()
  const {id, box, owner, revoke} = req.body ?? {}
  if ((revoke !== undefined && (revoke !== true || box !== undefined)) ||
      ((box !== undefined || revoke) && (typeof owner !== 'string' || !/^[a-f0-9]{64}$/.test(owner))))
    return res.status(400).end()
  if (typeof id !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(id) ||
      (box !== undefined && (typeof box !== 'string' || !/^[A-Za-z0-9+/]{40,12040}={0,2}$/.test(box))))
    return res.status(400).end()
  const {UPSTASH_REDIS_REST_URL:url, UPSTASH_REDIS_REST_TOKEN:token, VERCEL_ENV} = process.env
  if (!url || !token || VERCEL_ENV !== 'production') return res.status(503).end()
  const key = 'letter:' + id
  const action = box ? 'write' : revoke ? 'revoke' : 'read'
  const limit = limitKey(req,action,token)
  if (!limit) return res.status(429).end()
  const proof = action === 'read' ? '' : createHash('sha256').update(owner).digest('hex')
  try {
    const response = await fetch(url, {
      method:'POST', headers:{Authorization:'Bearer ' + token, 'Content-Type':'application/json'},
      body:JSON.stringify(['EVAL',store,5,'daily:'+action,limit[0],key,'hour:'+limit[2],'daily:bytes',
        box ? 500 : 1500,limit[1],action,box || '',proof]),
      signal:AbortSignal.timeout(5000)
    })
    if (response.ok) {
      const {result} = await response.json()
      if (result === 'limited') return res.status(429).end()
      if (result === null) return res.status(box ? 409 : 404).end()
      if (typeof result === 'string') {
        res.setHeader('Content-Type','text/plain')
        return res.status(200).end(result)
      }
    }
  } catch { /* Never echo credentials or upstream errors. */ }
  return res.status(503).end()
}

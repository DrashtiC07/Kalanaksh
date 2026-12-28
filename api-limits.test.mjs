import { expect, it, vi, afterEach } from 'vitest'
import letter from './api/letter.js'
import visits from './api/visits.js'

afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.useRealTimers()})

it('rejects malformed revocation, limits bursts before Redis and separates routes',async()=>{
  vi.useFakeTimers()
  vi.stubEnv('VERCEL_ENV','production')
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN','test')
  vi.stubEnv('UPSTASH_REDIS_REST_URL','https://example.invalid')
  const fetch=vi.fn(async()=>({ok:true,json:async()=>({result:'OK'})}))
  vi.stubGlobal('fetch',fetch)
  const headers={host:'test',origin:'https://test','content-type':'application/json','x-kalanaksh-visit':'1'}
  const req={headers,method:'POST',body:{id:'A'.repeat(43)+'=',revoke:true}}
  const res={setHeader(){},status(code){this.code=code;return this},end(){},json(){}}
  await letter(req,res)
  expect(res.code).toBe(400)
  expect(fetch).not.toHaveBeenCalled()
  req.body={id:req.body.id}
  for(let i=0;i<31;i++) await letter(req,res)
  expect(res.code).toBe(429)
  expect(fetch).toHaveBeenCalledTimes(30)
  for(let i=0;i<11;i++) await visits(req,res)
  expect(res.code).toBe(429)
  expect(fetch).toHaveBeenCalledTimes(40)
  fetch.mockResolvedValueOnce({ok:true,json:async()=>({result:'limited'})})
  await visits({...req,method:'GET'},res)
  expect(res.code).toBe(429)
  req.body={id:req.body.id,box:'B'.repeat(44),owner:'a'.repeat(64)}
  for(let i=0;i<7;i++) await letter(req,res)
  expect(res.code).toBe(429)
  expect(fetch).toHaveBeenCalledTimes(47)
  vi.advanceTimersByTime(60000)
  await letter(req,res)
  expect(res.code).toBe(200)
})

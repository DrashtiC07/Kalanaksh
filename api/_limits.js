import { createHmac } from 'node:crypto'

// Reject bursts before spending Redis commands. Each warm instance has its own cache.
const recent = new Map()
const limits = { visit: 10, count: 60, read: 30, write: 6, revoke: 10 }
export function limitKey(req, action, token) {
  const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown'
  const minute = Math.floor(Date.now()/60000)
  const digest = createHmac('sha256',token).update(ip).digest('hex')
  const key = 'limit:' + action + ':' + minute + ':' + digest
  if (!recent.has(key) && recent.size >= 2048) recent.delete(recent.keys().next().value)
  const n = (recent.get(key) || 0) + 1
  recent.set(key,n)
  return n <= limits[action] ? [key,limits[action],digest] : null
}

// Shared across instances. Separate budgets keep traffic on one route
// from consuming the entire allowance for another.
export const guard = `
local function over(key,ttl,limit,amount)
  local n=redis.call('INCRBY',key,amount)
  if n==amount then redis.call('EXPIRE',key,ttl) end
  return n>tonumber(limit)
end
if over(KEYS[2],120,ARGV[2],1) or over(KEYS[1],86400,ARGV[1],1) then return 'limited' end
`

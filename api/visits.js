export default async function visits(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const increment = req.method === 'POST'
  if (!increment && req.method !== 'GET') return res.status(405).end()
  if (increment && (req.headers.origin !== 'https://' + req.headers.host ||
      req.headers['x-kalanaksh-visit'] !== '1')) return res.status(403).end()

  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token || process.env.VERCEL_ENV !== 'production') return res.status(204).end()
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify([increment ? 'INCR' : 'GET', 'kalanaksh:visits']),
      signal: AbortSignal.timeout(2500),
    })
    if (response.ok) {
      const { result } = await response.json()
      const baseline = Number(process.env.VISITS_BEFORE_LAUNCH || 0)
      const count = Number(result) + baseline
      if (!Number.isSafeInteger(baseline) || baseline < 0 || !Number.isSafeInteger(count) || count < 1) return res.status(204).end()
      if (!increment) res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60')
      return res.json(count)
    }
  } catch { /* Keep the footer usable when the counter is offline. */ }
  return res.status(204).end()
}

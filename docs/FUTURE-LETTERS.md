# Future letters

Scheduled delivery is inactive. The handler lives in `src/features/letters/server/future.mjs`. Expose it at `/api/future` and configure the daily job before enabling delivery.

The sender can schedule a letter from the sealed preview. Ordinary links stay client-side.
No live service is required for ordinary sharing, replies, PNGs, printing or music.

## Before enabling

Use a dedicated Upstash Redis database with persistence and eviction disabled.
Use a verified Resend sender with link and open tracking disabled. Keep the domain stable.
Set these server-only variables in Vercel, never in source control or client variables.

- LETTER_ORIGIN — canonical HTTPS origin without a trailing slash
- LETTER_FROM — verified sender
- LETTER_KEY — 32 random bytes encoded as 64 hex characters. Keep a secure backup. Changing it makes pending letters and active links unreadable.
- CRON_SECRET — independent random secret for Vercel's scheduled GET
- UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN — database REST credentials
- RESEND_API_KEY — restricted sending key

Enable VITE_FUTURE_LETTERS=true for the production build only after configuring the server.
Check the daily cron in Vercel, then test with your own inbox before announcing the feature.
The first email contains a six-digit verification code valid for 10 minutes.
A valid code schedules one letter. The server encrypts queued addresses and letters using AES-256-GCM.
This is server-side encryption. Anyone with the delivered link can open it, including a mail provider with access to the message.

## Operations

The daily job targets 09:00 India time. Timing and inbox delivery are not guaranteed.
Each run attempts up to 80 due letters. Failed sends retry on the next run for up to seven days.
Monitor failures, backlog, provider quotas and bounces. Disable new scheduling if capacity runs low.
Successful sends remove queued addresses. Reader links expire after 30 days.
Do not log request bodies, codes or reader links. Provider logs and backups have separate retention policies.
Turning off the UI flag does not cancel pending jobs. Keep the endpoint and secrets active until the last link expires.

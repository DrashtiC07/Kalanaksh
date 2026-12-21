# Kalanaksh Letters — support and paid delivery

## Recommended first release

Assuming the creator receives payouts in India, keep writing, all five presets, preview, copy link and native sharing free. After the sender copies a link, offer one quiet **Buy us a chai** link. Use “Support Kalanaksh” and “Optional. Your letter is ready to share.” Do not interrupt the recipient or imply a copied letter was delivered.

Use [Razorpay Payment Pages](https://razorpay.com/docs/payments/payment-pages/) only after Razorpay confirms eligibility for voluntary creator support. [Sign up in India](https://accounts.razorpay.com/auth/?auth_intent=signup&x-country-code=IN) and complete onboarding. Keep VITE_CHAI_URL blank until the checkout, amount, public merchant identity, receipt and payout have been verified. Use the direct HTTPS hosted page on pages.razorpay.com or rzp.io without a query string or fragment. Rebuild after setting the variable. The app checks URL format only. It sends no letter content or referrer. If the page becomes unavailable, clear the variable and rebuild.

## What to charge for

| Sender pays | Proposed product | Recipient experience |
| --- | --- | --- |
| Free | Existing copy/share link | Open the same animated envelope |
| $1 | One email delivery now | Open without an account |
| $2 | Schedule one delivery with date and timezone | Open on the chosen day |
| $3 | Three immediate deliveries purchased together | Each person gets a separate link |

These are pricing experiments. Launch one paid option first, preferably the $2 scheduled letter. A pack needs a way to recover unused credits. Never preselect a tip or require payment to read. Offer INR prices set independently for Indian customers. Confirm the processor's amount and currency minimums before displaying any price. For comparison, [Sendwishonline](https://sendwishonline.com/en/pricing/card) lists free cards and a $2.99 premium card. Its group-card audience differs from a personal letter.

## Provider checks

- **Buy Me a Coffee** lists [India under Stripe Express](https://help.buymeacoffee.com/en/articles/6258038-supported-countries-for-payouts-on-buy-me-a-coffee), subject to eligibility. Its [price guide](https://help.buymeacoffee.com/en/articles/8052257-how-to-change-your-coffee-price) lists $3, $5 and $10 defaults and up to three suggested amounts. Its [widget guide](https://help.buymeacoffee.com/en/articles/9877493-how-do-you-switch-between-the-two-support-widget-layouts) describes a different range. Check $1, $2 and $3 in the actual dashboard before promising those choices. Start with one $3 chai if necessary.
- **Ko-fi** offers [zero platform fees on one-time tips on Free](https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee). Standard takes 5%. [PayPal or Stripe](https://help.ko-fi.com/hc/en-us/articles/115003980093-How-do-I-get-paid) still processes the money. [PayPal India](https://www.paypal.com/in/cshelp/article/can-i-use-paypal-to-receive-payments-from-indian-customers-help1049) excludes domestic receipts. [Direct Stripe India onboarding](https://support.stripe.com/questions/india-faq?locale=en-GB) is invite-only. Check eligibility separately for each platform.
- **Razorpay** is my first choice for testing paid delivery with an approved Indian business account. Check [UPI pricing](https://razorpay.com/upi-payment-gateway-india/) and [international acceptance](https://razorpay.com/international-payment-gateway-india/). Standard domestic pricing is 2% plus applicable GST. International cards are advertised at up to 3% under stated conditions. USD availability requires [activation](https://razorpay.com/learn/breaking-down-the-requirements-for-accepting-international-payments-through-razorpay/). Confirm product approval, conversion, minimums and settlement terms. Do not assume a gateway approved for sales will also approve tips.

## Why small amounts matter

Illustrative creator proceeds in USD, rounded per transaction. [Buy Me a Coffee fees](https://help.buymeacoffee.com/en/articles/8105744-how-to-calculate-charges-on-your-payment) modelled as 5% platform + 2.9% processing + $0.30 + 0.5% payout, all percentages applied to gross for estimation. The provider also describes a possible 1% international charge. The second column models a 3% card fee only. These figures exclude FX, applicable tax, refunds, chargebacks and email costs. They are estimates, not payout quotes.

| Gross | Buy Me a Coffee estimate | 3% gateway example |
| --- | ---: | ---: |
| $1 | $0.62 | $0.97 |
| $2 | $1.53 | $1.94 |
| $3 | $2.45 | $2.91 |

At that fixed fee, one $3 payment saves $0.60 versus three separate $1 payments before rounding.

## Paid delivery implementation plan

The current letter lives in a reversible URL fragment. Anyone with the link can read it. A client-only paywall is bypassable. Keep that free path and sell a real delivery service.

1. Show the amount, delivery time, timezone, recipient preview, cancellation deadline and refund terms. Collect a recipient email only for delivery. Confirm consent and prevent bulk abuse with rate limits.
2. Create an expiring order server-side using a fixed price table. Keep the recipient and content out of the processor metadata, logs and redirect URLs. Store the minimum delivery data encrypted, with a short deletion deadline. Use random, revocable read links for hosted letters. Disclose who can read the message.
3. Create a [hosted payment link](https://razorpay.com/docs/api/payments/payment-links/create-standard/) with a unique reference and partial payments disabled. Pass only a random order reference. Keep secrets in server-only environment variables. The browser returning from checkout can show “Checking payment” only.
4. [Verify the webhook](https://razorpay.com/docs/webhooks/validate-test/) using the raw request body and secret. [Confirm capture](https://security.razorpay.com/security/checklist/), order reference, currency and exact amount on the backend. Deduplicate events and atomically enqueue one delivery per order. Retry with a stable delivery key. Never deliver twice on retries.
5. Use a verified sender domain, a durable scheduled queue, bounce handling, an abuse contact and a refund process. Distinguish queued, accepted by mail provider, bounced and refunded. Avoid tracking pixels. Do not claim an email was read.
6. In sandbox mode test cancellation, wrong amount, forged callback, duplicate webhook, delayed capture, schedule timezone, failed email, resend and refund. Confirm business, tax, privacy and receipt requirements before going live. Keep payment activation separate from deployment.


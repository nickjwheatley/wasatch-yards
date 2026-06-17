# Wasatch Yards — Website

A modern redesign of [wasatchyards.com](https://wasatchyards.com/). Static site, no build step, no dependencies — just open `index.html` in a browser.

## Pages
- **index.html** — landing page: hero (original mountain photo preserved), services, "why us", reviews, and contact.
- **billing.html** — mock pay-your-bill / checkout flow.

## Features
- **Reviews** — homeowners can leave a star rating + review. Posts instantly and persists in the browser via `localStorage` (`wy_reviews_v1`). Ships with seed reviews including the original testimonial from Suzanne K.
- **Contact** — "request a free bid" form with validation. Leads are saved locally (`wy_leads_v1`) so nothing is lost before a backend is wired up.
- **Billing** — plan picker (weekly care / seasonal / custom invoice), live order summary with fee + tax, animated credit-card preview, Luhn card-number check, and a success/receipt state. **Demo only** — no payment is processed and no card data is stored or transmitted. Receipts keep last-4 only (`wy_payments_v1`).

## Going live later
- **Payments:** replace the simulated submit in `assets/js/billing.js` with a real processor (e.g. Stripe Checkout / Payment Intents). The form never handles the full card number server-side as written.
- **Contact + reviews:** point the form/review submit handlers at an API endpoint (or a service like Formspree) instead of `localStorage`.
- **Contact details:** phone `(801) 920-8319` is real (from the original site); `hello@wasatchyards.com` is a placeholder — update it.

## Structure
```
index.html          landing page
billing.html        mock billing/checkout
assets/css/styles.css
assets/js/main.js    nav, scroll reveal, reviews, contact
assets/js/billing.js plan picker, card preview, mock payment
assets/images/hero.jpg   original Wasatch peak photo (preserved)
```

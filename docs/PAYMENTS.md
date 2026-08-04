# Payment Integration — Design Notes

## Two providers, one finalization path

Stripe and Chapa are wired up as parallel options at checkout, but both funnel into the same `finalizeSuccessfulPayment()` function in `payment.service.js`. Whichever provider confirms a charge, the outcome is identical: the `Payment` row is marked `SUCCEEDED`, the `Booking` moves `PENDING → CONFIRMED`, an `Invoice` is generated, a `Notification` is created, and confirmation + receipt emails go out. Keeping this in one place means a bug in "what happens after a successful payment" only has to be fixed once.

## Stripe: hosted Checkout + webhook

- `POST /payments/initiate` with `provider: "STRIPE"` creates a **Stripe Checkout Session** and returns its hosted `checkoutUrl` — the guest is redirected there, never handles a card number on our servers.
- Stripe confirms payment asynchronously via a **webhook** (`checkout.session.completed`), not the browser redirect back to `success_url` — a redirect proves the browser came back, not that Stripe actually captured the money. Trusting only the redirect would let someone confirm a booking just by visiting the success URL directly.
- **The webhook route is registered specially.** Stripe's signature check (`stripe.webhooks.constructEvent`) needs the exact raw bytes of the request body; by the time `express.json()` has parsed and would need to re-serialize it, the signature no longer matches. So `POST /api/v1/payments/webhook/stripe` is mounted directly on `app` in `app.js`, using `express.raw()`, **before** the global `express.json()` middleware — every other route sees parsed JSON as normal.

## Chapa: initialize + explicit verify

Chapa's flow is initialize → redirect → verify, and unlike Stripe there's no signed webhook body to check — so the safety property comes from a different place:
- `initializeChapaPayment` creates a `tx_ref` and a **`PENDING` `Payment` row up front**, before the guest ever leaves the site.
- `GET /payments/chapa/verify?tx_ref=...` — hit either by Chapa's server-to-server callback or the guest's own return redirect — **re-queries Chapa's own verify API** for that `tx_ref` rather than trusting any status the redirect claims. It only finalizes if Chapa's API itself confirms success, and only for a `tx_ref` that has a matching pre-created `Payment` row — so nobody can fabricate a payment by hitting this endpoint with a made-up reference.

## Idempotency

Both paths funnel through the same finalize function, which is safe to call twice for the same transaction:
- Looks up the `Payment` by `providerRef` first — if it's already `SUCCEEDED`, it's a retried webhook/verify call and returns immediately, no-op.
- Separately checks whether the booking is already `CONFIRMED` with an invoice, in case a different `providerRef` somehow raced (shouldn't happen with one provider per booking, but cheap to guard).
- This matters because **webhooks are retried by design** — Stripe will re-send a webhook if it doesn't get a 200 back in time, and the handler has to tolerate that without double-charging state or generating two invoices.

## Frontend

- `PayBooking.jsx` — the guest picks a provider, we call `/payments/initiate`, and `window.location.href` hands off to the provider's hosted checkout. No card form lives in this codebase at all.
- `BookingDetails.jsx` reads a `?payment=success|cancelled|processing` query param (set in the provider's `success_url`/`cancel_url`/`return_url`) purely for a friendly banner — **the actual confirmation always comes from the backend's webhook/verify path**, never from this query param. If the banner says "success" but the webhook hasn't landed yet, the booking still correctly shows `PENDING` for a few seconds — that lag is expected and stated in the copy, not hidden.

## What's deliberately deferred

- Failed-payment webhook handling (`payment_intent.payment_failed`, etc.) — right now a failed Stripe payment just leaves the booking `PENDING`, which is the same state as never starting checkout, so nothing is broken, but there's no explicit "your card was declined" messaging yet.
- Refunds — the `PaymentStatus.REFUNDED` enum value exists in the schema for when this is needed, but no code path sets it yet.
- Telebirr (listed as optional in the brief) — not built; would follow the same `finalizeSuccessfulPayment` pattern as Chapa.

## Next step

Module 9: the admin dashboard — analytics (revenue, occupancy, popular rooms), and management CRUD screens for hotels/rooms/bookings/payments/customers/employees/reviews from the frontend, using the APIs modules 4–8 already built.

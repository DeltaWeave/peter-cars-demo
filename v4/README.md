# V4 — independent buying website and enquiry workspace

Separate static GitHub Pages prototype. V1–V3 are unchanged. The homepage uses first-person draft marketing copy, warm tones, editorial serif typography and an illustrative handover image reused from V3 (not a photograph of Peter or a customer). There are no cars for sale.

## Demo journey

- Visit /v4/ and choose "Use example car details." Continue through the three steps and request an example offer.
- /v4/admin/ is the enquiry inbox, with unread badges, an in-page alert on new enquiries arriving in another tab of the same browser, search, status filters, contact details (examples only), offer, follow-up date and notes.
- Data resides in browser localStorage under a V4-specific key. No backend, cross-device synchronisation, login, live vehicle lookups, price calculation, email or push notifications. All contact details are fictitious. The demo is publicly accessible; do not enter real customer data.

## Live build

Keep the deployed public website and protected admin separate. Connect a secure server-side enquiry endpoint and persistent database. Require authentication and role-based access for the admin, server-side validation, anti-spam and rate limiting, audit history, appropriate privacy information and retention controls. Convert the in-page badge to live updates via authenticated subscription or polling, and consider opt-in web push if the admin is closed. Verify contact method, actual Peter photography, service area, payment/collection and price comparison policies before launch.

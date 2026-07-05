# Darjeeling Premium Travel Platform — PRD

## Original Problem Statement
Premium Darjeeling tourism ecosystem: tourists + verified drivers + admin, multilingual, AI planner, payments, Awwwards-worthy UI.

## Implemented — v1 (2026-02-05)
- Cinematic hero + luxury search card + weather widget
- Packages bento / editorial destinations / fleet / drivers / testimonials / FAQ / footer
- Multilingual EN / BN / HI
- Auth (tourist/driver/admin) with seeded demo accounts
- 7 booking types + Razorpay demo checkout
- Tourist / Driver / Admin dashboards
- AI Trip Planner (Claude Sonnet 4.5 streaming)

## Implemented — v2 (2026-02-05)
- Nepali locale (4 languages)
- In-app notifications (bell + unread badge, driver alerts on new bookings)
- Real-time WebSocket chat with history
- Live driver tracking via Leaflet + OSM (no key needed)
- SOS floating button + emergency contact + helplines (100/102/1363)
- Wallet + referral (₹200 both sides) + coupons (SUNRISE10 / TEATIME500)
- Admin CMS (packages/destinations/hotels/coupons) with image upload via Emergent Object Storage

## Implemented — v3 (2026-02-05)
- **Driver KYC** — upload license, aadhaar, vehicle RC, insurance, PAN; admin approve/reject; auto-verify after 3 approvals
- **Payouts** — bank details form, request payout, admin marks paid, notification back to driver
- **Chat read receipts** — single check (sent) → double check (read) via `read_by` array on messages
- **Chat typing indicator** — `{kind:'typing'}` WS event with 2.5s decay
- **Nepali** — booking + AI planner strings covered

## Demo Credentials
- tourist@demo.com / driver@demo.com / admin@demo.com — password `password123`

## Backlog
- Real Razorpay live keys + webhook (currently DEMO)
- Firebase FCM push (currently in-app only)
- Public trip-sharing URL, photography spots, tea festival calendar
- Admin approval UI for KYC/payouts (backend endpoints ready, admin UI still uses screens per resource)

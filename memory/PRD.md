# Darjeeling Premium Travel Platform — PRD

## Original Problem Statement
Build a premium, world-class travel platform for Darjeeling: complete tourism ecosystem (tourists + verified drivers + admin), multilingual EN/BN/HI, AI trip planner, Razorpay payments, Awwwards-worthy UI.

## Personas
- **Tourist** — browses, plans, books, pays, tracks trips live, uses AI planner, chats with driver, SOS
- **Driver** — accepts/completes rides, chats with tourist, tracks earnings, availability toggle, broadcasts location
- **Admin** — verifies drivers, oversees revenue, monitors SOS, CMS for content

## Implemented — v1 (2026-02-05)
- Cinematic hero + luxury search card + weather badge
- Signature packages bento, editorial destinations, fleet, verified drivers, testimonials, marquee, FAQ, footer
- Multilingual EN / BN / HI (instant switch)
- JWT auth (tourist/driver/admin) + seeded demo accounts
- 7 booking types + Razorpay demo checkout
- Tourist / Driver / Admin dashboards
- AI Trip Planner (Claude Sonnet 4.5) streaming JSON

## Implemented — v2 (2026-02-05)
- **Nepali locale** added (4 languages total)
- **In-app Notifications** — bell in navbar, per-user notification collection, driver alerts on new bookings
- **Real-time Chat** — WebSocket `/api/ws/chat/{booking_id}` with history persisted in Mongo, drawer UI on both dashboards
- **Live Driver Tracking** — Leaflet + OpenStreetMap map, driver auto-broadcasts location every 10s when online, tourist tracks with 5s polling
- **SOS Flow** — Floating red button (tourists only) → sends geolocation + notifies admins + emergency contact form + helpline (100/102/1363)
- **Wallet + Referrals** — Every user gets a referral code, redeem gives ₹200 to both, transaction history
- **Coupons** — Seeded SUNRISE10 & TEATIME500, `/api/coupons/validate` for pricing, admin can add/delete
- **Admin CMS** — Tabs for packages, destinations, hotels, coupons with create + delete flows + image upload via Emergent Object Storage

## Demo Credentials
- tourist@demo.com / driver@demo.com / admin@demo.com — password `password123`

## Backlog (P1/P2)
- Real Razorpay live keys + webhook (currently demo)
- Firebase FCM push (in-app only for now)
- Driver document upload (KYC), payout flow
- Nepali translations for full booking + AI planner strings
- Photography spots, hidden gems, tea festival calendar, road/traffic alerts
- Presence indicators + typing in chat, message read receipts
- Trip sharing page (public URL after booking)

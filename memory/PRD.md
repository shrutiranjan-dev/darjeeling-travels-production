# Darjeeling Premium Travel Platform — PRD

## Original Problem Statement
Build a premium, world-class travel platform for Darjeeling, West Bengal. A complete tourism ecosystem connecting tourists with verified drivers, tour operators, hotels, packages and experiences — combining the best of Airbnb, Booking.com, Uber and MakeMyTrip. Awwwards-worthy UI, multilingual (EN/BN/HI), tourist/driver/admin dashboards, AI trip planner, Razorpay payments.

## User Choices
- Stack: React (CRA) + FastAPI + MongoDB
- Scope: Full ecosystem (Tourist + Driver + Admin)
- AI: Claude Sonnet 4.5 via Emergent LLM key
- Payments: Razorpay (demo mode until keys provided)
- Media: Unsplash / Pexels images

## Personas
- **Tourist** — browses, plans, books, pays, tracks trips, uses AI planner
- **Driver** — receives requests, accepts/completes rides, tracks earnings
- **Admin** — oversees users, drivers, revenue, verifies drivers

## Implemented (2026-02-05)
- Cinematic hero with ken-burns bg, luxury glass search card, live weather badge
- Signature packages bento grid, destinations editorial, fleet showcase, verified drivers, testimonials, marquee, FAQ, premium footer
- Multilingual: EN / BN / HI switchable instantly (i18n dictionary)
- Auth (JWT + bcrypt) with tourist / driver / admin roles + seeded demo accounts
- Booking flow (7 types: airport, sightseeing, hourly, oneway, roundtrip, multiday, package) with Razorpay checkout (demo fallback)
- Tourist dashboard (upcoming/past/wallet/saved)
- Driver dashboard (availability toggle, pending requests, accept/complete, earnings)
- Admin dashboard (aggregate stats, revenue, driver verification)
- AI Trip Planner streaming Claude Sonnet 4.5 → structured day-wise JSON
- Weather API, seeded packages/destinations/vehicles/hotels/drivers

## Backlog
- **P1**: Real Razorpay keys wiring, Google Maps + live driver tracking, SOS button flow, wallet/coupons/referrals
- **P1**: Nepali translation, chat with driver/support
- **P2**: Firebase notifications, offline maps, itinerary sharing, travel journal, admin CMS + coupon management
- **P2**: Photography spots, hidden gems, tea festival calendar, road/traffic alerts

## Demo Credentials
- tourist@demo.com / password123
- driver@demo.com / password123
- admin@demo.com / password123

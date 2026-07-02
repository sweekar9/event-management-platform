# Event Management Platform

A full-stack event platform where organizers create events and sell tickets, and
attendees browse, book, and get a QR-coded ticket they can be checked in with at the
door. Organizers get live dashboards for sales, attendance, and check-in analytics.

The frontend (Next.js) and the API (Express + MongoDB) are **separate applications**
that talk over REST with JWT auth. The API is deliberately decoupled so it can back
other clients later (a mobile app, a scanner device) and scale independently of the web
frontend.

## Features

- **Roles.** Three roles — attendee, organizer, admin — with permissions enforced on
  the API, not just hidden in the UI. Attendees book; organizers manage their own
  events; admins can act across all of them.
- **Events & ticketing.** Organizers create events with a capacity and price and publish
  them. Attendees book tickets and receive a unique ticket code.
- **Seat availability.** Seats are decremented with a single conditional database update,
  so two people booking the last seats at the same time can never oversell the event —
  the database enforces the invariant, and a failed booking returns the seats.
- **QR check-in.** Every ticket carries a QR code. Organizers scan or type the code to
  check an attendee in; a ticket can only be used once, and only by the organizer who
  owns that event.
- **Email notifications.** Booking a ticket sends a confirmation email. The default
  transport prints the email to the server log, so the app runs with no mail account;
  set SMTP credentials to send for real.
- **Analytics.** Per-event stats (tickets sold, revenue, check-in rate, bookings per day)
  and an organizer overview across all their events, with charts.

## Tech stack

| Layer    | Choice                                             |
|----------|----------------------------------------------------|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind  |
| API      | Node.js, Express, TypeScript                        |
| Database | MongoDB via Mongoose                                |
| Auth     | JWT (Bearer tokens), bcrypt password hashing        |
| Other    | Zod validation, nodemailer, qrcode                  |

Charts are hand-rolled SVG and QR codes are generated server-side, so the frontend pulls
in no charting or QR dependency.

## Repository layout

```
event-management-platform/
  server/   Express + MongoDB REST API (TypeScript)
  client/   Next.js frontend (TypeScript, Tailwind)
  package.json   convenience scripts that drive both packages
```

The two packages are independent — each has its own dependencies and its own `.env`.

## Prerequisites

- Node.js 18+ (built and tested on Node 22)
- npm
- A MongoDB database — either a local `mongod` or a free MongoDB Atlas cluster

## Setup

From the repository root:

```bash
# Install dependencies for both packages
npm run install:all
```

### 1. Configure and start the API

```bash
cd server
cp .env.example .env
# Edit .env: set MONGODB_URI and a JWT_SECRET
npm run seed     # loads demo accounts, events, and bookings (requires MongoDB)
npm run dev      # API on http://localhost:4000
```

### 2. Configure and start the frontend

In a second terminal:

```bash
cd client
cp .env.example .env
# NEXT_PUBLIC_API_URL defaults to http://localhost:4000/api — fine for local dev
npm run dev      # app on http://localhost:3000
```

Open http://localhost:3000 and sign in with a demo account below.

## Demo accounts

After running `npm run seed`, these accounts exist. All use the password **`password`**.

| Role      | Email                   | Can do                                          |
|-----------|-------------------------|-------------------------------------------------|
| Admin     | `admin@events.test`     | Everything, across all organizers' events        |
| Organizer | `organizer@events.test` | Create/manage events, check attendees in         |
| Attendee  | `attendee@events.test`  | Browse events, book tickets, view QR tickets      |

Extra attendees (`mia@`, `leo@`, `aria@events.test`) exist so the seeded analytics have
real numbers, including some tickets already checked in.

## Trying the main flow

1. Sign in as the attendee, open an event, and book a ticket. Check the server log — the
   confirmation email is printed there.
2. Go to **Your tickets** to see the booking and its QR code.
3. Sign in as the organizer, open **Your events → Manage**, and type a ticket code into
   the check-in box. The attendee flips to "checked in" and the check-in rate updates.

## API overview

All routes are prefixed with `/api`. Protected routes expect an `Authorization: Bearer
<token>` header.

| Method | Path                       | Access             | Purpose                        |
|--------|----------------------------|--------------------|--------------------------------|
| POST   | `/auth/register`           | public             | Create an account              |
| POST   | `/auth/login`              | public             | Log in, receive a JWT          |
| GET    | `/auth/me`                 | authenticated      | Current user                   |
| GET    | `/events`                  | public             | List published events          |
| GET    | `/events/:id`              | public             | Event detail                   |
| POST   | `/events`                  | organizer, admin   | Create an event                |
| PATCH  | `/events/:id`              | owner, admin       | Update an event                |
| GET    | `/events/:id/stats`        | owner, admin       | Per-event analytics            |
| GET    | `/events/:id/attendees`    | owner, admin       | Attendee roster                |
| POST   | `/bookings`                | attendee, admin    | Book tickets (atomic seats)    |
| GET    | `/bookings/mine`           | authenticated      | Booking history + QR codes     |
| POST   | `/bookings/check-in`       | organizer, admin   | Check a ticket in by code      |
| GET    | `/analytics/overview`      | organizer, admin   | Totals across your events      |

## Tests

The API has unit tests (Vitest) covering the ticket-code format, JWT round-tripping, and
the validation schemas:

```bash
cd server
npm test
```

## Notes on scope

This is a portfolio project, so a few deliberate simplifications are worth naming:

- Seat reservation uses a conditional update rather than a multi-document transaction.
  That is correct for single-document seat counting; a payment flow spanning multiple
  documents would want a transaction (and a replica set).
- Payments are represented by a price and revenue figures but there is no real payment
  processor wired in.
- Auth uses JWTs in `localStorage`. That is simple and common; a production build handling
  real money would likely move to httpOnly cookies to reduce XSS token-theft risk.

## License

MIT — see [LICENSE](LICENSE).

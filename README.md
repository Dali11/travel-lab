# Travel Lab

A booking site for trips in Malawi. Visitors choose a ready-made trip or plan their
own, see an estimate, and send a booking request. You reply with a quote from the
admin area, and the customer accepts it on their own booking page.

Built with Next.js 16, React 19, Tailwind 4, Drizzle and Postgres.

## Set up

```bash
npm install
npm run db:push        # adds the booking tables to the database in .env.local
ADMIN_PASSWORD="at least 12 characters" npm run admin:create -- yourname
npm run dev
```

`db:push` only adds tables and columns to the earlier version of this database. It
does not remove the old ones. Bookings cannot be saved until it has run.

Settings in `.env.local`:

| Variable | Needed | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string |
| `ADMIN_SECRET` | Yes | Signs admin sessions. 16 characters or more |
| `SITE_URL` | When live | Public address, used in emails and the sitemap |
| `SMTP_USER`, `SMTP_PASSWORD` | For email | A mailbox to send from. For Gmail, an [app password](https://myaccount.google.com/apppasswords) |
| `SMTP_HOST`, `SMTP_PORT` | Not for Gmail | Another mail service. Port 465 unless set |
| `RESEND_API_KEY`, `EMAIL_FROM` | Instead of a mailbox | Resend, with a sender on a domain verified there |
| `BOOKINGS_EMAIL` | No | Where new requests and messages are sent. The mailbox itself unless set |

Customers are emailed when they send a request, ask for a change, get a quote, accept,
are confirmed, cancel, or when a payment is recorded (`lib/booking-emails.ts`). An email
that fails is noted in the booking's history in `/admin`.

Without the email settings nobody is notified. Requests still appear in `/admin`.

## How a booking moves

1. The visitor sends a request. The server works out the estimate again from its own prices.
2. It appears in `/admin` under "Needs you". You send a quote with a total and a message.
3. The customer accepts, asks for a change or cancels on their booking page.
4. After they accept, you confirm the trip and record the payment. The site takes no payments.

## Where things are

| Path | What it holds |
| --- | --- |
| `lib/catalog/` | Destinations, stays, activities, trips, photos and default prices |
| `components/home/flight-scene.ts` | The 3D flight at the top of the home page, drawn with three.js. Loaded after the page; `public/flight/still-*.jpg` shows first, and stays if the device cannot draw 3D |
| `scripts/make-terrain.py` | Builds the satellite and height pictures in `public/flight/`. Its map bounds must match `flight-scene.ts` |
| `lib/travel-facts.ts` | Visa rules, flights into Malawi and the seasons, with their sources. Check them again before changing the date |
| `lib/services.ts` | Air tickets, visa help, transfers and courses: the wording on the services page, menu and footer |
| `lib/pricing.ts` | How an estimate is worked out |
| `lib/content.ts` | Booking steps and common questions |
| `app/(site)/` | Public pages |
| `app/admin/` | Bookings, messages, prices and settings |
| `db/schema.ts` | Database tables |

Prices, photos, hidden items and contact details can be changed in `/admin` without
editing code. The rates that come with the code are guide prices from public sources,
not agreed rates. Replace them with your own before taking bookings.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

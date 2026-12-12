<div align="center">
  <img src="./client/public/klogo.jpeg" alt="Kickstart logo" width="80" height="80">

  <h3 align="center">Kickstart</h3>

  <p align="center">
    Everything you need to buy and sell startups. No hassle.
    <br />
    <a href="https://kickstart-client.vercel.app/"><strong>Live demo</strong></a>
    ·
    <a href="https://kickstart-server.vercel.app/apidocs">API docs</a>
  </p>
</div>

<p align="center">
  <img src="./docs/architecture.svg" alt="Kickstart architecture" width="100%">
</p>

## About

Kickstart is a marketplace where founders list startups for sale and buyers explore, shortlist and book a call.

- Browse startups across Fintech, AI, Food and EdTech with stage, revenue, asking price and rating
- Startup detail pages, wishlist and slot booking
- Trending acquisitions, a founder reading list, pricing plans and a contact form
- JWT authentication, plus a one-click guest login

**Guest login:** "Explore as a Guest" on the login page, or `guestuser@gmail.com` / `guestuser`.

## Screenshots

<p align="center">
  <img src="./docs/landing.jpg" alt="Kickstart landing page" width="49%">
  <img src="./docs/explore.jpg" alt="Explore startups" width="49%">
</p>

## How it works

The diagram at the top shows the full flow:

- **Browsing:** the React client calls the API through the Vercel CDN, which serves catalogue pages from a 5-minute edge cache.
- **Reads:** on a cache miss the Express API checks Redis (1 hour TTL) and falls back to MongoDB Atlas.
- **Auth:** wishlist and booking requests carry a JWT that the API verifies; adding or deleting data needs the admin key.
- **Side services:** Cloudinary stores uploaded images and Courier sends booking emails.
- **Keep-alive:** a Vercel cron and a GitHub Actions workflow call `/healthcheck`, which pings MongoDB and Redis so the free tiers stay active.
- **Data:** `npm run seed` loads the startup catalogue, blog list and guest account.

The diagram source is `docs/architecture.excalidraw`; open it at excalidraw.com to edit.

## Built with

- **Client:** React 17, React Router, Tailwind CSS, twin.macro, styled-components, Framer Motion
- **Server:** Node.js 22, Express, MongoDB Atlas (Mongoose), Redis Cloud, JWT, Joi, Multer, Cloudinary, Courier, Swagger
- **Hosting:** Vercel (two projects from this repo)

## Project structure

```
client/                React app
  src/API_Calls/       API fetch helpers
  src/components/      Page sections
  src/pages/           Routed pages
  src/helpers/         Auth token and animation helpers
  src/config.js        API base URL and guest account
server/                Express API
  config/              MongoDB, Redis and Cloudinary clients
  controller/          Route handlers
  middleware/          Auth, error handling, uploads
  models/              Mongoose schemas
  routes/              /admin, /user and /apidocs routes
  scripts/             Seed script and catalogue data
  public/api.yaml      Swagger spec
  test/                API tests
.github/workflows/     Keep-alive health check
```

## Running locally

**Server**

```bash
cd server
npm install
cp .env.example .env    # fill in the values below
npm run dev             # http://localhost:5000/healthcheck
```

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `REDIS_HOSTNAME`, `REDIS_PORT`, `REDIS_PASSWORD` | Redis Cloud cache (optional, the API falls back to MongoDB) |
| `TOKEN_SECRET` | Signs user JWTs |
| `ADMIN_KEY` | Required in the `x-admin-key` header to add or delete data |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads on admin routes |
| `COURIER_API_KEY`, `COURIER_EVENT_ID` | Booking confirmation emails (optional) |

**Client**

```bash
cd client
npm install
npm start               # http://localhost:3000
```

The client uses the live API by default. Set `REACT_APP_API_URL=http://localhost:5000` to use a local server.

## Data

The catalogue lives in `server/scripts/data`. All companies and people are fictional.

```bash
cd server
npm run seed -- --dry-run --check-links   # validate data and links, writes nothing
npm run seed -- --yes                     # replace the catalogue and reset the guest account
npm run seed -- --guest                   # only refill the guest account's wishlist
```

Seeding never touches other users, their wishlists, bookings or contact requests.

## Tests

```bash
cd server
TEST_MONGODB_URI="<separate test database>" npm test
```

## Deployment

Two Vercel projects point at this repository:

| Project | Root directory | Notes |
|---|---|---|
| `kickstart-client` | `client` | Create React App build |
| `kickstart-server` | `server` | Express on Vercel Functions; add the server variables above |

When a change touches both, deploy the server first.

## Maintenance

- **Keep-alive:** free MongoDB Atlas clusters pause after 30 idle days and free Redis Cloud databases are deleted after 14. `/healthcheck` pings both. It runs daily from the Vercel cron in `server/vercel.json` and twice a day from `.github/workflows/keep-alive.yml`. GitHub disables scheduled workflows after 60 days without commits, so re-enable it from the Actions tab if needed.
- **Health:** https://kickstart-server.vercel.app/healthcheck should return `"mongo":"ok","redis":"ok"`.
- **Caching:** catalogue responses are cached for 5 minutes at the CDN and 1 hour in Redis. After editing data directly in MongoDB, changes show up once the cache expires.
- **Guest account:** if visitors empty its wishlist, run `npm run seed -- --guest`.
- **Admin routes:** send the `x-admin-key` header. Without `ADMIN_KEY` set on the server they stay closed.

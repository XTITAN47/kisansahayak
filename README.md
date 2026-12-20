# Krishi Sahayak 🌾

A full-stack marketplace where farmers sell produce directly to buyers. Farmers also get tools to manage stock and track revenue, and an AI assistant that answers farming questions in their own language.

**[▶ Live demo](https://kisansahayak-olive.vercel.app)** · [API health check](https://kisansahayak-j4ye.onrender.com/api/health)

> The API runs on Render's free tier, which sleeps when idle. The first request after a quiet period can take 30 to 50 seconds; after that it responds normally.

![React](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB)
![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?logo=redux&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-0F172A?logo=tailwindcss&logoColor=38BDF8)
![Node](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?logo=render&logoColor=black)

![Home page](docs/screenshots/home.png)

---

## Contents

- [Try it](#try-it)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Engineering highlights](#engineering-highlights)
- [API overview](#api-overview)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Deployment](#deployment)
- [Limitations and next steps](#limitations-and-next-steps)

---

## Try it

1. Open the [live demo](https://kisansahayak-olive.vercel.app) and **register as a Farmer**.
2. Add a product, then mark part of it as sold. The dashboard and Revenue page update straight away.
3. In a private window, **register as a Buyer**, open the Marketplace and buy that product. The farmer's stock goes down and the sale appears in their revenue.
4. Change the language from the navbar (13 Indian languages) or switch to dark mode.

---

## Features

### Farmers
- **Product listings:** 13 categories, units (kg, dozen, litre and others), price, an organic tag and stock quantity.
- **Stock management:** filters for in-stock, low-stock and sold-out products, and a low-stock alert on the dashboard.
- **Sales and revenue:** record offline sales; see revenue over 7 days, 30 days or 12 months, top products and revenue by category.
- **AI assistant:** farming advice from Google Gemini. It can also read and update the farmer's own stock, for example "set tomato stock to 40 kg", by text or by voice.
- **Farm profile:** farm details, plus location detection that turns GPS coordinates into an address.

### Buyers
- **Marketplace:** search by product, farmer or city; filter by category and organic; sort by newest, price or name.
- **Buying:** choose a quantity and buy in one step. Stock is checked and reserved atomically (see [highlights](#engineering-highlights)).
- **My Purchases:** a history of past orders with totals.

### Admins
- A platform overview (counts of farmers, buyers, products and admins) and user management, with filtering by role.

### Everyone
- **Sign-in:** Google Sign-In (OAuth 2.0 / OpenID Connect) or email/phone with a password.
- **13 languages:** English, Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese and Urdu.
- **Mobile-first design:** a bottom tab bar on phones, bottom-sheet dialogs, and a dark mode that follows the system setting.

---

## Screenshots

| Marketplace | Farmer dashboard |
|---|---|
| ![Marketplace](docs/screenshots/marketplace.png) | ![Farmer dashboard](docs/screenshots/farmer-dashboard.png) |

| AI assistant |
|---|
| ![AI assistant](docs/screenshots/ai-assistant.png) |

**On a phone** (home page in dark mode, marketplace, a farmer's products):

<p>
  <img src="docs/screenshots/mobile-home.png" width="260" alt="Home page on mobile, dark mode" />
  <img src="docs/screenshots/mobile-marketplace.png" width="260" alt="Marketplace on mobile" />
  <img src="docs/screenshots/mobile-products.png" width="260" alt="Farmer products on mobile" />
</p>

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 6, Redux Toolkit, React Router 7, Tailwind CSS, Recharts, i18next |
| Backend | Node.js, Express 5, Mongoose 8 |
| Database | MongoDB Atlas |
| Auth | Google Identity Services and `google-auth-library`; JWT; bcrypt |
| AI and voice | Google Gemini through its OpenAI-compatible API, with tool calling; Web Speech API |
| Security | Helmet, CORS allow-list, `express-rate-limit` |
| Hosting | Vercel (frontend), Render (API) |

---

## Architecture

```mermaid
flowchart LR
    U[Browser<br/>React SPA on Vercel] -- "REST + JWT" --> A[Express API<br/>on Render]
    U -- "Google Sign-In<br/>(ID token)" --> G[Google Identity]
    A -- "verify ID token" --> G
    A -- Mongoose --> D[(MongoDB Atlas)]
    A -- "chat + tool calls" --> AI[Gemini API]
    A -- "images" --> C[Cloudinary]
```

- The React app is a static build served by Vercel. It calls the API at the URL set in `VITE_API_URL`.
- The API has no session state. Every protected route reads a JWT from the `Authorization` header, then checks the user's role (`farmer`, `buyer` or `admin`).

---

## Engineering highlights

These are the parts most worth discussing:

1. **Purchases can't oversell.** A purchase runs a single `findOneAndUpdate` with the condition `quantityAvailable >= qty` and `$inc: -qty`. Two buyers who order the last items at the same moment can't both succeed. If writing the sale record fails, the stock is put back. See [purchaseController.js](api/controllers/purchaseController.js).
2. **Google sign-in alongside passwords.** The browser gets an ID token from Google. The API verifies it with `google-auth-library` (checking the signature, audience and expiry) and then issues its own JWT. First-time Google users pick a role before an account is created. A Google user can add a password later, and a password user who signs in with the same Google email is linked to their existing account.
3. **An AI assistant that can act, not just answer.** Gemini receives two tools, `getStock` and `updateStock`, and calls them on the farmer's behalf. The tools only touch the signed-in farmer's own products. See [aiAssistantController.js](api/controllers/aiAssistantController.js).
4. **Security basics covered.** Helmet headers; a CORS allow-list that accepts Vercel preview URLs through a safe wildcard; rate limits on the auth routes; bcrypt password hashing; regex-escaped search input; and public farmer profiles that never expose phone numbers or email addresses.
5. **Built for production.** The API fails fast when required config is missing, exposes `/api/health`, and caches its MongoDB connection. The frontend lazy-loads routes and splits vendor code into separate chunks. It also pings the API when the page loads, so the free server is already waking up before the user's first action.
6. **Responsive by design, not as an afterthought.** Tables become cards on small screens, dialogs become bottom sheets on phones, touch targets are at least 44 px, and the layout respects the safe areas around notches. Every page was screenshot-tested at phone, tablet and desktop widths in light and dark mode.

---

## API overview

All routes are prefixed with `/api`. 🔒 means the route needs a JWT.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/google`, 🔒 `GET /auth/me`, 🔒 `PUT /auth/password` |
| Products | `GET /products` (search, category and farmer filters), `GET /products/:id`, 🔒 farmer: `POST /products`, `PUT /products/:id`, `DELETE /products/:id`, `GET /products/farmer/me` |
| Purchases | 🔒 buyer: `POST /purchases`, `GET /purchases/me` |
| Sales | 🔒 farmer: `POST /sales/record`, `GET /sales`, `GET /sales/stats` |
| Users | `GET /users/farmers`, `GET /users/farmers/:id`, 🔒 `PUT /users/profile`, `PUT /users/farmers/profile`, `PUT /users/language`; 🔒 admin: `GET /users`, `DELETE /users/:id` |
| AI assistant | 🔒 `POST /assistant`, `GET /assistant/stock` |
| Location | `POST /location/reverse-geocode` |
| Health | `GET /health` |

---

## Project structure

```
kisansahayak/
├── api/                    Express REST API
│   ├── controllers/        Route handlers (auth, products, sales, purchases, AI)
│   ├── models/             Mongoose schemas: User, FarmerProfile, Product, Sale
│   ├── routes/             Express routers
│   ├── utils/              Auth and role guards, AI stock tools, Cloudinary, helpers
│   ├── db/                 Cached MongoDB connection
│   ├── scripts/            makeAdmin.js
│   └── index.js            App setup: security, CORS, routes, health check
├── client/                 React + Vite frontend
│   └── src/
│       ├── pages/          Public pages plus farmer/, buyer/ and admin/ areas
│       ├── components/     Layout, navigation, forms and shared UI
│       ├── redux/          Auth state (Redux Toolkit)
│       ├── hooks/          Voice input and other hooks
│       ├── i18n/           Translations for 13 languages
│       └── utils/          Axios instance, formatting, text-to-speech
├── docs/screenshots/       Images used in this README
├── render.yaml             Render blueprint for the API
└── package.json            Root scripts for running the API and client
```

---

## Run it locally

**Requirements:** Node.js 20 or later, and MongoDB (local or Atlas).

```bash
git clone https://github.com/XTITAN47/kisansahayak.git
cd kisansahayak

# 1. API (http://localhost:5000)
cd api
cp .env.example .env     # set MONGO_URI and JWT_SECRET; the other keys are optional
npm install
npm run dev

# 2. Client (http://localhost:5173), in a second terminal
cd client
cp .env.example .env     # VITE_API_URL can stay empty in development
npm install
npm run dev
```

To make an account an admin, run `npm run make-admin -- you@example.com` inside `api/`.

<details>
<summary><b>Environment variables</b></summary>

**API (`api/.env`)**

| Variable | Required | Purpose |
|---|---|---|
| `MONGO_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Secret used to sign session tokens |
| `JWT_EXPIRE` | no | How long a session lasts, e.g. `30d` |
| `CLIENT_URLS` | no | Extra allowed frontend origins, comma separated; `*` is allowed for one part of the hostname |
| `GOOGLE_CLIENT_ID` | no | Turns on Google Sign-In |
| `GEMINI_API_KEY` | no | Turns on the AI assistant |
| `CLOUDINARY_*` | no | Image uploads |

**Client (`client/.env`)**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL. Leave empty in development to use `localhost:5000`. Production uses `client/.env.production`. |
| `VITE_GOOGLE_CLIENT_ID` | The same Google client ID as the API. Leave it empty to hide the Google button. |

</details>

<details>
<summary><b>Setting up Google Sign-In</b></summary>

1. In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type **Web application**.
2. Under **Authorized JavaScript origins**, add `http://localhost:5173` and your production URL. No redirect URI is needed.
3. Put the client ID in `GOOGLE_CLIENT_ID` (API) and in `VITE_GOOGLE_CLIENT_ID` (client).

</details>

---

## Deployment

| Part | Platform | Settings |
|---|---|---|
| API | Render Web Service | Root directory `api`, build `npm ci --omit=dev`, start `npm start`, health check `/api/health`. You can also use **New → Blueprint**, which reads `render.yaml`. |
| Database | MongoDB Atlas | Free M0 cluster; Network Access set to allow `0.0.0.0/0` (or Render's outbound IPs) |
| Client | Vercel | Root directory `client`, framework preset Vite. The API URL comes from `client/.env.production`. |

Render environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` and `JWT_EXPIRE`, plus `GOOGLE_CLIENT_ID` and `GEMINI_API_KEY` if you use them. The live Vercel domain and its preview URLs are allowed by default; add any other domain to `CLIENT_URLS`.

---

## Limitations and next steps

- **No online payments.** A purchase records the order and reduces stock; adding Razorpay or Stripe is the natural next step.
- **No delivery tracking.** Orders have no shipping or status workflow yet.
- **Voice input needs Chrome or Edge**, because it relies on the browser's Web Speech API.
- **No automated tests.** Testing has been manual so far, through API scripts and screenshot checks across screen sizes. The next step is Jest and Supertest for the API and Playwright for the main user flows.

---

**Author:** Vimarsh Thakur · [GitHub @XTITAN47](https://github.com/XTITAN47)

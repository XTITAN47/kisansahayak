# Krishi Sahayak 🌾

**Krishi Sahayak** (Agricultural Assistant) is a comprehensive farmer-centric platform that empowers farmers with AI-powered assistance, modern product management tools, and complete farming operation support. Built with cutting-edge technology and multilingual capabilities, it provides farmers with everything they need to succeed in modern agriculture.

---

## 🎯 Vision

Empowering every farmer with intelligent technology, fostering agricultural growth through AI assistance, smart farming tools, and comprehensive operational support - making modern farming accessible to all.

---

## 🚀 Core Features

### 🌱 **Farmer-Centric Platform**

- **Multi-role System** — Farmers and Admins with specialized dashboards
- **Product Management** — Complete CRUD operations with image upload, categorization, and inventory tracking
- **Advanced Search & Filtering** — Search by category, location, farmer, price range, and organic options
- **Order Management** — Full order lifecycle from placement to delivery/pickup completion

### 🤖 **AI-Powered Intelligence**

- **Multilingual AI Assistant** — Google Gemini-powered farming advice in 11+ Indian languages
- **Smart Inventory Management** — AI-driven stock tracking and automated inventory updates
- **Voice Integration** — Complete speech-to-text and text-to-speech in multiple languages
- **Intelligent Query Processing** — Natural language understanding for farming queries and commands
- **Contextual Responses** — AI provides tailored advice based on farmer's location and crops

### 🗣️ **Advanced Communication**

- **Real-time Messaging** — Direct farmer communication with message history
- **Voice Features** — Voice input/output with customizable settings and language-specific synthesis
- **Multilingual Support** — 11+ Indian languages with automatic translation
- **Notification System** — Real-time updates for orders, messages, and system events

### 🚚 **Flexible Fulfillment**

- **Dual Delivery Options** — Pickup and delivery with configurable schedules and pricing
- **Business Hours Management** — Farmers can set custom pickup hours or use standard business hours
- **GPS Location Services** — Precise location detection for accurate deliveries and farmer discovery
- **Smart Scheduling** — Time-slot based pickup system with availability validation
- **Delivery Zones** — Geographic area management for delivery services

### 🔐 **Security**

- **Google Sign-In (OAuth 2.0 / OpenID Connect)** — "Continue with Google" as the main sign-in; email/phone + password kept as a fallback
- **Signed session tokens** — after sign-in the API issues its own JWT; role-based access for farmers, buyers and admins
- **Password Encryption** — bcrypt hashing; Google-only accounts can add a password later from their profile
- **Hardened API** — Helmet headers, CORS allow-list, rate limiting on auth routes, no private contact details on public endpoints

### 🌍 **Location Intelligence**

- **GPS Integration** — Automatic location detection with high accuracy
- **Address Geocoding** — Convert coordinates to human-readable addresses
- **Regional Optimization** — Optimized for Indian locations and addressing systems
- **Delivery Zone Management** — Smart delivery area calculations and farmer proximity

### 📱 **User Experience**

- **Responsive Design** — Mobile-first approach with Tailwind CSS for all screen sizes
- **Progressive Features** — Voice controls, offline capabilities, and accessibility features
- **Real-time Updates** — Live notifications, order status updates, and inventory changes
- **Intuitive Navigation** — Role-based interfaces optimized for different user types

---

## 🛠️ Technology Stack

### **Frontend**

- **React 18** with hooks, Redux Toolkit for state management
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for responsive and modern styling
- **React Router** for navigation and protected routes
- **i18next** for internationalization across 13+ languages
- **Web Speech API** for voice recognition and synthesis

### **Backend**

- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM for data modeling
- **JWT** for authentication and session management
- **Cloudinary** for image storage and optimization

### **AI & Voice Technologies**

- **Google Gemini AI** for intelligent farming assistance and natural language processing
- **Text-to-Speech & Speech-to-Text** with multi-language support
- **Smart Response Generation** for contextual AI conversations

### **Infrastructure & Deployment**

- **Vercel** for seamless deployment and hosting
- **RESTful API** architecture with comprehensive error handling
- **Environment-based Configuration** for secure production deployments

---

## 🌐 Supported Languages

Krishi Sahayak supports **13+ Indian languages** with full localization:

- **English** (en) - Primary language
- **Hindi** (hi) - हिंदी
- **Bengali** (bn) - বাংলা
- **Telugu** (te) - తెలుగు
- **Marathi** (mr) - मराठी
- **Tamil** (ta) - தமிழ்
- **Gujarati** (gu) - ગુજરાતી
- **Kannada** (kn) - ಕನ್ನಡ
- **Malayalam** (ml) - മലയാളം
- **Punjabi** (pa) - ਪੰਜਾਬੀ
- **Odia** (or) - ଓଡ଼ିଆ
- **Assamese** (as) - অসমীয়া
- **Urdu** (ur) - اردو

---

## �️ Project Structure

```
Kisaan/
├── api/                           # Backend API Server
│   ├── controllers/              # Business logic and API handlers
│   ├── models/                   # Database schemas and models
│   ├── routes/                   # API route definitions
│   ├── utils/                    # Helper functions and middleware
│   └── index.js                  # Server entry point
├── client/                       # Frontend React Application
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── pages/               # Application pages and views
│   │   ├── redux/               # State management (Redux Toolkit)
│   │   ├── hooks/               # Custom React hooks
│   │   ├── utils/               # Helper utilities and services
│   │   └── i18n/                # Internationalization files
│   └── package.json
├── docs/                         # Documentation and setup guides
└── README.md                     # Project overview and introduction
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB (local or Atlas)
- Git (optional)

### Quick Setup

```bash
# API
cd api
cp .env.example .env        # fill in MONGO_URI, JWT_SECRET, GOOGLE_CLIENT_ID, GEMINI_API_KEY
npm install
npm run dev                 # http://localhost:5000

# Client (second terminal)
cd client
cp .env.example .env        # set VITE_GOOGLE_CLIENT_ID
npm install
npm run dev                 # http://localhost:5173
```

Make an account an admin with `npm run make-admin -- you@example.com` (inside `api/`).

### Google Sign-In setup

1. Open [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
2. Configure the OAuth consent screen (External, app name, support email).
3. **Create credentials → OAuth client ID → Web application.**
4. Under **Authorized JavaScript origins** add `http://localhost:5173` and your production URL
   (for example `https://your-app.vercel.app`). No redirect URI is needed.
5. Put the client ID in **both** `api/.env` (`GOOGLE_CLIENT_ID`) and `client/.env` (`VITE_GOOGLE_CLIENT_ID`).

If no client ID is set, the Google button is hidden and email/password sign-in still works.

### Deploying (API on Render, client on Vercel)

**API → Render.** Easiest: Dashboard → **New → Blueprint** and pick this repo; `render.yaml` sets everything up.
For an existing Web Service use **Root Directory** `api`, **Build** `npm ci --omit=dev`, **Start** `npm start`,
**Health check** `/api/health`. (Running from the repo root also works: the root `package.json` installs and
starts the API.)

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGO_URI` | MongoDB **Atlas** connection string; in Atlas → Network Access allow `0.0.0.0/0` |
| `JWT_SECRET` | long random string |
| `JWT_EXPIRE` | e.g. `30d` |
| `CLIENT_URLS` | your Vercel URL(s), comma separated; `*` allowed for previews, e.g. `https://kisansahayak.vercel.app,https://kisansahayak-*.vercel.app` |
| `GOOGLE_CLIENT_ID` | optional, enables Google sign-in |
| `GEMINI_API_KEY` | optional, enables the AI assistant |

Check it at `https://<your-service>.onrender.com/api/health`.

**Client → Vercel.** Import the repo, set **Root Directory** to `client` (framework: Vite). Deploying from the repo
root also works thanks to the root `vercel.json`.

| Variable | Value |
|---|---|
| `VITE_API_URL` | your Render URL, e.g. `https://kisansahayak-api.onrender.com` (no trailing slash) |
| `VITE_GOOGLE_CLIENT_ID` | same client ID as the API (optional) |

Redeploy the client after changing these: Vite bakes them in at build time.
Free Render instances sleep when idle; the first request after a nap can take up to a minute.

---|---|
| `NODE_ENV` | `production` |
| `MONGO_URI` | MongoDB Atlas connection string (allow `0.0.0.0/0` in Atlas network access) |
| `JWT_SECRET` | long random string |
| `JWT_EXPIRE` | e.g. `30d` |
| `GOOGLE_CLIENT_ID` | from the step above |
| `CLIENT_URLS` | comma-separated client origins, e.g. `https://your-app.vercel.app` |
| `GEMINI_API_KEY` | for the AI assistant |
| `CLOUDINARY_*` | only if you use image uploads |

Check it at `https://<api-domain>/api/health`.

**Client (`client/` as the root directory, framework preset Vite)**

| Variable | Value |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | same client ID |
| `VITE_API_URL` | leave empty: `client/vercel.json` proxies `/api/*` to the API project |

Update the `destination` in `client/vercel.json` if your API project has a different domain.

---

## 🎯 Key Use Cases

### For Farmers

- **Product Management** - List products with detailed descriptions, pricing, and fulfillment options
- **Order Processing** - Manage incoming orders with flexible delivery/pickup scheduling
- **AI-Powered Assistance** - Get farming advice, manage inventory through voice commands
- **Direct Communication** - Messaging system for better customer service

### For Platform Administrators

- **User Management** - Oversee user activities and manage platform operations
- **Content Moderation** - Manage products, categories, and platform quality
- **Analytics & Insights** - Monitor platform performance and user engagement
- **System Configuration** - Manage notifications, categories, and platform settings

---

## 🤝 Contributing

We welcome contributions to improve the Krishi Sahayak platform! Whether it's bug fixes, feature enhancements, or documentation improvements, your contributions are valuable.

### How to Contribute

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---


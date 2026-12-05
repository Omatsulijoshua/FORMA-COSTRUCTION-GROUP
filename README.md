# FORMA Construction Group

An interactive, scroll-driven **3D structural construction showcase** and **full-stack Next.js 16 portal** built for **FORMA Construction Group** — covering structural steel fabrication, slipform concrete cores, heavy civil works, project quote estimation, authentication, and live workspace operations.

---

## Highlights

- **11-Chapter Cinematic 3D Scroll Showcase (`/`)**
  - Pinned multi-scene viewport with GPU-composited scroll choreography from crane rigging (`#top`) and shop fabrication (`#fabrication`) to a 3D dispatch flatbed truck & trailer passage (`#logistics`), 14-storey steel-and-glass erection with drifting parallax clouds (`#structure`), interactive floor selection & window fly-in into an animated engineer interior fit-out (`#fit-out`), telehandler heavy lifting (`#equipment`), owned fleet ledger (`#fleet`), 310+ delivered structures (`#scale`), slipform concrete (`#concrete`), dimensioned `W460×113` steel erection (`#erection`), and a swinging forged crane hook contact finale (`#contact`).
- **60fps Mobile-First Responsive Experience**
  - Adaptive touch-native scroll physics (`pointer: coarse` low-latency tracking without fighting iOS/Android inertial momentum).
  - Zero per-frame forced layout reads (cached section metrics, document height, and tower alignment refreshed on resize/orientation change).
  - Safe-area insets (`viewport-fit=cover`), `44px+` touch targets, `16px` mobile form inputs (preventing iOS Safari auto-zoom), swipe-scrollable tabs/tables, and custom narrow-screen layouts for all 11 3D chapters and portal routes.
- **Full-Stack Next.js 16 Backend & Persistent Storage**
  - Built-in JSON database (`data/forma-db.json`, atomically written and auto-seeded on first run) with `crypto.scryptSync` password hashing, `crypto.timingSafeEqual` verification, and HMAC-SHA256 signed `HttpOnly` session cookies (`forma_session`, 7-day TTL).
- **Complete Responsive Portal & Interactive Auth Flow**
  - Dedicated `/get-started`, `/login` (**Sign In →** + **Continue with Google**), `/signup`, `/workspace`, `/quote`, and `/services/[slug]` (`steel`, `concrete`, `civil`) pages.
- **Standalone Local Preview (`FORMA-Local-Preview.html`)**
  - Self-contained single-file HTML showcase synced with the same 3D animations, mobile scroll engine, and interactive portal overlays (connects to `/api/*` when hosted, with automatic `localStorage` fallback offline).

---

## Quick Start

### Prerequisites
- **Node.js 20+** and **npm**

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build & Start
```bash
npm run build
npm run start
```

### 4. Standalone Offline Preview (Optional)
Open `FORMA-Local-Preview.html` directly in any modern desktop or mobile browser — no build step required.

---

## Demo Account & Authentication

On first launch, `lib/db.js` automatically seeds `data/forma-db.json` with a demo account, 3 structural quote requests, and 4 construction projects:

| Field | Value |
| :--- | :--- |
| **Email** | `demo@forma.com` |
| **Password** | `Forma2026!` |

- On `/login`, click **Fill Demo** for 1-click sign-in, register a new account at `/signup`, or click **Continue with Google** to test the Google account chooser (`POST /api/auth/google`).

---

## Pages & Routes

| Route | Description |
| :--- | :--- |
| `/` | Main 11-chapter 3D scroll showcase with live auth-aware header, chapter drawer, trade links, and backend-connected quick quote form |
| `/get-started` | Onboarding hub routing to Sign In, Create Account, Quote Estimation, and all 3 trade divisions |
| `/login` | Sign In page (**Sign In →** + **Continue with Google** account picker + demo fill helper) |
| `/signup` | Account registration page with Email/Password and Google sign-in |
| `/workspace` | Authenticated FORMA Operations Dashboard (KPIs, live quote status updates, active builds, `+ Add Build Project` modal, Fleet & Cranes table) |
| `/quote` | Full structural estimating form (`?trade=` prefill supported) returning a persisted `FRM-2026-XXXX` reference ID |
| `/services/steel` | Steel Structures division specs, capabilities, and execution workflow |
| `/services/concrete` | Concrete cores, post-tensioned slabs, and foundations division page |
| `/services/civil` | Civil Works, viaducts, earthworks, and heavy fleet division page |

---

## Backend REST API

| Method & Endpoint | Auth | Description |
| :--- | :--- | :--- |
| `POST /api/auth/register` | Public | Creates a user with `scrypt` hashed password and sets signed `HttpOnly` session cookie |
| `POST /api/auth/login` | Public | Verifies email/password and issues signed `HttpOnly` session cookie |
| `POST /api/auth/google` | Public | Upserts Google-authenticated user and issues session cookie |
| `POST /api/auth/logout` | Session | Invalidates DB session and clears `forma_session` cookie |
| `GET /api/auth/me` | Optional | Returns `{ user }` for the active session cookie or `{ user: null }` |
| `GET /api/quotes` | **Required** | Returns all persisted structural quote requests (`401` if unauthenticated) |
| `POST /api/quotes` | Public / Session | Validates and saves a new quote request with an auto-generated `FRM-2026-XXXX` ID |
| `PATCH /api/quotes/[id]` | **Required** | Updates a quote's status (`Pending`, `In Review`, or `Approved`) |
| `GET /api/projects` | Public | Returns all active and completed FORMA build projects |
| `POST /api/projects` | **Required** | Creates and persists a new build project in the dispatch schedule |

---

## Environment Variables (Optional)

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `FORMA_AUTH_SECRET` | Local dev fallback secret | Secret key used for HMAC-SHA256 signing of `forma_session` cookies (set a strong random string in production) |
| `FORMA_COOKIE_SECURE` | Auto-detected via HTTPS / `x-forwarded-proto` | Set to `true` to force the `Secure` cookie attribute in production deployments |

---

## Project Structure

```text
.
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── google/route.js      # Google sign-in endpoint
│   │   │   ├── login/route.js       # Credentials login endpoint
│   │   │   ├── logout/route.js      # Session revocation & cookie clear
│   │   │   ├── me/route.js          # Current session user lookup
│   │   │   └── register/route.js    # Account creation endpoint
│   │   ├── projects/route.js        # Active builds list & creation
│   │   └── quotes/
│   │       ├── route.js             # Quote list & submission
│   │       └── [id]/route.js        # Quote status update (PATCH)
│   ├── get-started/page.jsx         # Onboarding hub
│   ├── login/page.jsx               # Sign In page
│   ├── signup/page.jsx              # Create Account page
│   ├── quote/
│   │   ├── page.jsx                 # Quote page shell
│   │   └── QuoteFormClient.jsx      # Interactive quote form & receipt
│   ├── services/[slug]/page.jsx     # Static-generated trade pages (steel, concrete, civil)
│   ├── workspace/page.jsx           # Authenticated operations dashboard
│   ├── globals.css                  # 3D showcase styles & mobile responsive chapter rules
│   ├── portal.css                   # Scoped portal, auth card, quote & workspace styles
│   ├── layout.jsx                   # Root layout & mobile viewport configuration
│   └── page.jsx                     # 11-chapter 3D scroll showcase engine
├── components/
│   ├── AuthCard.jsx                 # Shared Sign In / Sign Up card + Google picker modal
│   └── PortalHeader.jsx             # Responsive portal navigation, mobile drawer & footer
├── lib/
│   ├── auth.js                      # HMAC-SHA256 session tokens & cookie helpers
│   ├── db.js                        # Atomic JSON DB, scrypt password hashing & seed data
│   └── services.js                  # Trade specs & workflow definitions
├── public/assets/                   # Photography, cloud cutouts, equipment & engineer rig sprites
├── FORMA-Local-Preview.html         # Self-contained offline HTML showcase + portal overlays
├── jsconfig.json                    # Path aliases (@/*)
├── next.config.mjs                  # Next.js 16 configuration
└── package.json                     # Scripts & dependencies (Next.js 16.2.6, React 19.2.4)
```

---

## Tech Stack

- **Framework:** Next.js `16.2.6` (App Router, Turbopack)
- **UI:** React `19.2.4`, custom CSS 3D transforms & scroll-linked animations (zero heavy third-party UI/animation bloat)
- **Backend & Security:** Next.js Route Handlers, Node.js `crypto` (`scrypt`, `timingSafeEqual`, HMAC-SHA256), `HttpOnly` cookies, atomic JSON persistence

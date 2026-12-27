# SkillSwap

**AI-Powered Peer-to-Peer Skill Exchange & Collaborative Learning Platform**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20TypeScript-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Backend-Express%20%2B%20Socket.IO-339933?logo=node.js&logoColor=white)
![FastAPI](https://img.shields.io/badge/AI%20Service-FastAPI%20%2B%20Python%203.11-009688?logo=fastapi&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?logo=mongodb&logoColor=white)
![Firebase](https://img.shields.io/badge/Auth%20%26%20Storage-Firebase-FFCA28?logo=firebase&logoColor=black)
![Docker](https://img.shields.io/badge/Deploy-Docker%20Compose-2496ED?logo=docker&logoColor=white)
![Security](https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-brightgreen)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

SkillSwap connects learners and mentors in a credit-based peer-learning economy—combining live collaborative classrooms, WebRTC video calls, escrow-protected session bookings, verified digital certificates, and a Python FastAPI AI intelligence suite.

---

## Snapshots

| Login | Registration |
| :---: | :---: |
| ![Login Interface](client/public/snaps/Fig_4_8_Login_Interface.png) | ![Register Interface](client/public/snaps/Fig_4_8b_Register_Interface.png) |

| User Dashboard | Session Management |
| :---: | :---: |
| ![User Dashboard](client/public/snaps/Fig_4_9_User_Dashboard.png) | ![Session Management](client/public/snaps/Fig_4_10_Session_Management_Interface.png) |

| Mentor Dashboard | Mentor Teaching Dashboard |
| :---: | :---: |
| ![Mentor Dashboard](client/public/snaps/Fig_4_11_Mentor_Dashboard.png) | ![Mentor Teaching Dashboard](client/public/snaps/Fig_4_11b_Mentor_Teaching_Dashboard.png) |

| Mentorship Retainer Circles | Credit Wallet & Transactions |
| :---: | :---: |
| ![Mentor Retainer Circles](client/public/snaps/Fig_4_11b_Mentor_Retainer_Circles.png) | ![Credit Transaction Interface](client/public/snaps/Fig_4_12_Credit_Transaction_Interface.png) |

---

## Architecture

```mermaid
flowchart LR
    Client["React + Vite Client\n(client/)"] -->|"/api + /socket.io"| Server["Express + Socket.IO Gateway\n(server/)"]
    Client -->|"Google Auth & Storage"| Firebase["Firebase\n(Auth + Storage Rules)"]
    Server -->|"Mongoose v9"| MongoDB["MongoDB Atlas\n(skillswap_db)"]
    Server -->|"Internal Secret Header"| AI["FastAPI AI Microservice\n(ai-service/)"]
    Razorpay["Razorpay Webhook\n(HMAC-SHA256)"] -->|"POST /api/wallet/webhook/razorpay"| Server
```

---

## Key Features

- **Skill Marketplace & Mentor Discovery** — Browse and filter mentors, skill offerings, availability calendars, ratings, and public profiles.
- **Credit Economy & Escrow Protection** — Atomic credit reservation on booking, escrow release on learner confirmation, refund guards against double-cancellation, and a verified **Razorpay webhook** (`HMAC-SHA256` + idempotency).
- **Interactive Collaborative Classroom** — Real-time synced whiteboard, shared session notes, WebRTC audio/video calling, and an **opaque-origin sandboxed code playground**.
- **AI Intelligence Suite (`ai-service/`)** — Multi-factor mentor matching, adaptive career roadmaps, resume gap analysis, content moderation, and SkillBot assistant.
- **Community, Workshops & Circles** — Group workshops, monthly mentorship retainer circles, discussion forums, resource sharing, coding assessments, and mock interviews.
- **Gamification & Verified Certificates** — XP, streaks, leaderboards, badges, and hash-verified completion certificates.
- **Admin Governance Console** — Platform analytics, user role/status management, dispute escrow arbitration, moderation queue, and live service health diagnostics.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`client/`)** | React 18, TypeScript, Vite 6, Tailwind CSS, TanStack Query, Framer Motion, Recharts, Socket.IO Client, Firebase SDK v13, Zod v4 |
| **Backend (`server/`)** | Node.js 20, Express 4, TypeScript, Mongoose 9, MongoDB 8, Socket.IO 4, Helmet, Rate Limiting, JWT + Refresh Cookies, Zod v4 |
| **AI Service (`ai-service/`)** | Python 3.11, FastAPI, Uvicorn, Pydantic v2 |
| **Infra & Security** | Docker Compose, Nginx reverse proxy with security headers, non-root containers, Firebase `storage.rules` |

---

## Security Highlights

- **Server-side Firebase ID token verification** (RS256 against Google public certs) for Google Sign-In.
- **JWT-authenticated Socket.IO** handshakes with MongoDB room membership checks for chats and classrooms.
- **Sandboxed classroom JS execution** using an opaque-origin `<iframe sandbox="allow-scripts">` with a 2s timeout.
- **Strict auth rate limiting** (`25 req / 15 min`), regex escaping on MongoDB searches, and `http(s)://` URL validation.
- **Shared-secret protection** (`X-AI-Internal-Secret`) between the API gateway and FastAPI AI service.
- **No committed secrets** — `.env` files are gitignored; copy from `.env.example` and `client/.env.example`.

---

## Quick Start

### 1. Environment Variables

Copy the template files and fill in your own values (never commit `.env`):

```bash
cp .env.example .env
cp client/.env.example client/.env
```

Required variables in `.env`:
- `MONGODB_URI` — MongoDB Atlas or local MongoDB connection string
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `AI_INTERNAL_SECRET` — generate with `openssl rand -hex 32`
- `FIREBASE_PROJECT_ID` — your Firebase project ID
- `RAZORPAY_WEBHOOK_SECRET` — required to enable verified production credit top-ups

### 2. Local Development

```bash
# Install workspace dependencies
npm install

# Install AI microservice dependencies
pip install -r ai-service/requirements.txt

# Seed sample data into MongoDB
npm run seed

# Start Client (:5173), API Server (:5000), and AI Service (:8000)
npm run dev
```

### 3. Docker Compose

```bash
# Ensure MONGO_ROOT_USER, MONGO_ROOT_PASSWORD, JWT_*, and AI_INTERNAL_SECRET are set in .env
docker compose up --build
```

### 4. Firebase Storage Rules

Deploy [storage.rules](storage.rules) to your Firebase project via the Firebase Console or CLI:

```bash
firebase deploy --only storage
```

---

## Project Structure

```text
skillswap/
├── client/          # React + TypeScript + Vite frontend & Nginx config
│   └── public/snaps # Application UI screenshots
├── server/          # Express + Socket.IO + Mongoose API gateway
├── ai-service/      # Python FastAPI AI microservice
├── docker-compose.yml
├── storage.rules    # Firebase Storage security rules
├── .env.example
└── start-all.js     # Full-stack local dev runner
```

---

## License

MIT

## Protecting Your Credentials

Hardcoded Firebase fallback keys have been removed from the source code. Before running the client locally:

1. Copy `client/.env.example` to `client/.env` (never commit `.env` files).
2. Fill in your own `VITE_FIREBASE_*` project values.
3. Restrict your Firebase Web API key by HTTP referrer in Google Cloud Console for production deployments.

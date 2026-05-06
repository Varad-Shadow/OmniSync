# OmniSync — Advanced Synchronized Creative Platform

[![CI](https://github.com/your-org/omnisync/actions/workflows/ci.yml/badge.svg)](https://github.com/your-org/omnisync/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Apollo GraphQL](https://img.shields.io/badge/Apollo-GraphQL-311C87?logo=apollographql)](https://www.apollographql.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org/)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa)](https://web.dev/progressive-web-apps/)

---

## 📐 Tech Stack

| Layer | Technology |
|---|---|
| **Language** | TypeScript 5.x (strict, no `any`) across entire monorepo |
| **Frontend** | React 18 + Vite + PWA (Workbox) |
| **Styling** | Tailwind CSS + Glassmorphism Design System |
| **3D Visuals** | React Three Fiber + Three.js (technology-themed geometry) |
| **API** | Apollo GraphQL (Server + Client) |
| **Backend** | Node.js + Apollo Server 4 |
| **Serverless** | AWS Lambda-compatible serverless functions |
| **Mobile** | React Native with Expo |
| **Auth** | Username-based JWT authentication (no email required) |
| **CI/CD** | GitHub Actions |

---

## 🗂️ Monorepo Structure

```
omnisync-monorepo/
├── client/          # React PWA frontend
├── server/          # Node.js GraphQL backend
├── functions/       # Serverless cloud functions
├── mobile/          # React Native (Expo) app
├── docs/            # Architecture & API documentation
└── .github/
    └── workflows/   # GitHub Actions CI/CD
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.x
- npm >= 9.x
- Expo CLI (`npm install -g expo-cli`) for mobile

### Install All Dependencies

```bash
# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install

# Install mobile deps
cd ../mobile && npm install
```

### 🔧 Environment Setup

Create `.env` in `/server`:

```env
PORT=4000
JWT_SECRET=your_super_secret_key
NODE_ENV=development
```

Create `.env` in `/client`:

```env
VITE_GRAPHQL_URI=http://localhost:4000/graphql
```

---

## ▶️ Running Concurrently (Recommended)

Install the root `concurrently` helper:

```bash
npm init -y && npm install -D concurrently
```

Add to root `package.json` scripts:

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev --prefix server\" \"npm run dev --prefix client\"",
    "dev:mobile": "npm run start --prefix mobile",
    "type-check": "concurrently \"npm run type-check --prefix server\" \"npm run type-check --prefix client\"",
    "lint": "concurrently \"npm run lint --prefix server\" \"npm run lint --prefix client\""
  }
}
```

Then run:

```bash
npm run dev
```

---

## 📡 GraphQL API

The GraphQL playground is available at: `http://localhost:4000/graphql`

### Key Operations

- `registerUser(username, password)` — Register with **username only** (no email)
- `loginUser(username, password)` — Authenticate and receive JWT
- `getProfile(userId)` — Fetch user profile
- `getArtworks(userId)` — List artworks for a user

See [API Reference](./docs/API_REFERENCE.md) for complete documentation.

---

## 🎨 UI Themes

OmniSync ships with two built-in themes:

| Theme | Description |
|---|---|
| **Vibrant Light** | Bright glassmorphism with vivid gradients and frosted panels |
| **Black Matte Polished** | Deep matte-black with subtle chrome accents and neon highlights |

Toggle via the theme switcher in the top-right of the app.

---

## 🌐 PWA Capabilities

- Offline caching of static assets and GraphQL responses
- Installable on desktop and mobile
- Background sync for pending mutations
- Push notification ready

---

## 📱 Mobile App

```bash
cd mobile
expo start
```

Scan the QR code with the Expo Go app.

---

## 🏗️ Architecture

See [ARCHITECTURE.md](./docs/ARCHITECTURE.md) for deep-dive documentation on:

- PWA offline/GraphQL cache interaction
- 3D animation performance optimization
- Serverless image processing pipeline
- Glassmorphism design token system

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit with conventional commits: `git commit -m "feat: add my feature"`
4. Push and open a Pull Request against `main`

---

## 📜 License

MIT © OmniSync Team

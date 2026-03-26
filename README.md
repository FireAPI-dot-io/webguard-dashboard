# 🛡️ WebGuard Frontend

**WebGuard** is a next-generation security dashboard for developers and freelancers, built to integrate with the **FireAPI Tools Marketplace**. It allows you to protect your web projects by enforcing access controls remotely.

---

## 🚀 Getting Started

### 1. Installation

```bash
npm install
```

### 2. Environment Configuration

Create a `.env` file from `sample.env`:

```bash
cp sample.env .env
```

**Required Variables:**

- `NEXT_PUBLIC_WEBGUARD_API_URL`: URL of your WebGuard Backend (e.g., `http://localhost:4010`).
- `NEXT_PUBLIC_FIREAPI_SSO_VERIFY_URL`: FireAPI's verification endpoint (e.g., `https://api.fireapi.io/api/sso/verify`).
- `NEXT_PUBLIC_API_URL`: Base API path for the frontend (e.g., `http://localhost:4010/api`).

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5007](http://localhost:5007) to view the app.

---

## 🔐 FireAPI SSO Integration Guide

This application does not have a traditional login page. Instead, it uses **FireAPI SSO**.

### How it Works (The Handshake)

1. **Incoming Request**: Users arrive at `/auth/sso?token=...` after being redirected from FireAPI.
2. **Handshake**: The `SSOPage` (`src/app/auth/sso/page.tsx`) captures the token. It then:
   - Calls FireAPI to verify the token.
   - Sends the verified data to our backend to sync the user profile.
3. **Session Persistence**: Once verified, the session is stored in `localStorage` via the `sessionManager` utility.

### Protecting Routes

Use the `sessionManager.isAuthenticated()` check in your components or middleware to ensure only logged-in users can access the dashboard.

---

## 📁 Project Structure

```text
src/
├── app/            # Next.js App Router (Pages & Layouts)
│   ├── auth/       # SSO and Error pages
│   └── app/        # Main Dashboard (Protected area)
├── components/     # Reusable UI components (Tailwind + Lucide)
├── lib/            # Utilities (Session management, API helpers)
└── types/          # TypeScript interface definitions
```

---

## 💡 Developer Tips

- **Local Development**: If you are testing SSO locally, make sure your FireAPI backend has `http://localhost:5007` added to its `ALLOWED_LOCAL_ORIGINS`.
- **State Management**: Authentication state is managed client-side for performance. Always check `sessionManager.get()` for the latest user metadata.
- **Styling**: We use **Tailwind CSS v4**. Modern CSS features like `@theme` are used for the dark mode aesthetic.

---

Built by the **FireAPI** team to empower the developer community.

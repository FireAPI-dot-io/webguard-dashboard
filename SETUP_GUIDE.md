# 🚀 FireAPI Tool Setup Guide

This guide explains how to build and configure your Apps/Tools to work seamlessly within the FireAPI ecosystem (iframed dashboard, SSO, etc.).

## 1. Iframe Compatibility (Crucial)

To allow your tool to be displayed inside the FireAPI Admin Dashboard, you must configure your security headers to permit iframing.

### For Next.js Apps

Update your `next.config.ts` (or `next.config.js`):

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            // Allow framing from any domain (Public)
            value: "frame-ancestors *",
            // OR restrict to FireAPI specifically:
            // value: "frame-ancestors 'self' https://fireapi.io http://localhost:5173",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

### For Express/Node.js Apps

If you are serving static files or a custom frontend, use the `helmet` middleware or set headers manually:

```javascript
app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy", "frame-ancestors *");
  res.removeHeader("X-Frame-Options"); // Modern browsers use CSP frame-ancestors
  next();
});
```

---

## 2. Authentication (SSO Integration)

FireAPI uses a token-based Single Sign-On (SSO) flow. When a user opens your tool from the dashboard, FireAPI appends a `token` to your URL.

### The Flow:

1. **Detect Token**: Check the URL search parameters for `?token=...`.
2. **Verify Token**: Send a POST request to the FireAPI Verify URL.
3. **Initialize Session**: Once verified, create a local session for the user in your app.

### Example Implementation (React/Next.js):

```typescript
const searchParams = useSearchParams();
const token = searchParams.get('token');

const verifyToken = async () => {
  const response = await fetch('https://api.fireapi.io/api/sso/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  
  const result = await response.json();
  if (result.success) {
    // Log user in locally using result.data (user info, email, etc.)
  }
};
```

---

## 3. CORS Configuration

Ensure your backend allows requests from the FireAPI domains.

```javascript
// Example in Express
const cors = require('cors');

app.use(cors({
  origin: ['https://fireapi.io', 'http://localhost:5173'],
  credentials: true
}));
```

---

## 4. Best Practices for Iframed Tools

- **Responsive Design**: Use flexible layouts (Tailwind CSS, Flexbox) as your tool will live inside a dashboard container.
- **Avoid Heavy Redirects**: Try to handle authentication silently via the SSO token to provide a "native" feel.
- **Same-Origin Policy**: If you need to access cookies/localStorage across domains, ensure you handle `SameSite=None; Secure` flags appropriately.

---

*Need help? Contact the FireAPI Developer Support team.*

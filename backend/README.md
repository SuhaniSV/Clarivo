# Clarivo API

Render settings (after these files are on `main`):
- Runtime: Node
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`

Required Render environment variables:
- `NODE_ENV=production`
- `FRONTEND_URL=https://suhanisv.github.io`
- `MONGODB_URI` (MongoDB Atlas connection string)
- `SESSION_SECRET` (long random secret)
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_CALLBACK_URL` (set after Render gives the service URL; append `/api/auth/google/callback`)

Endpoints:
- `GET /` and `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/google`
- `GET /api/auth/google/callback`
- `GET /api/auth/me`
- `POST /api/auth/logout`

Fiverr is not implemented as sign-in: Fiverr does not provide a general public OAuth login for arbitrary apps. Add a Fiverr connection only if Clarivo obtains approved API/partner access.

# NairobiHub

NairobiHub is a Next.js App Router application.

## Development
```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Routes
- / — Home
- /videos — Videos
- /favourites — Favourites
- /trending-short-nudes-and-sexy-videos-in-kenya — Trending
- /signin — Sign in
- /create-account — Create account
- /model/apply — Model application
- /[slug] — Listing detail route

The current UI uses demonstration data. Authentication screens are frontend-only until the NestJS API is connected. Google and email/password controls currently show an integration notice and do not create sessions.

## Planned NestJS authentication integration

The frontend is intentionally not coupled to an authentication vendor. When the NestJS backend is ready, connect the UI to its API and implement:
- Email/password registration and sign-in
- Google OAuth start and callback
- Session/token refresh and sign-out
- Password reset request and completion

Configure the API base URL as a deployment environment variable when integration begins. Do not put private API secrets in `NEXT_PUBLIC_*` variables.


## Backend integration

The frontend uses the NestJS API deployed as the separate `nairobihub-backend` Vercel project. Set the server-only `BACKEND_API_URL` environment variable to the backend base URL (for example, `https://nairobihub-backend.vercel.app/api/v1`).

Browser requests go through the same-origin Next.js API proxy at `/api/*`. The proxy forwards requests and the HttpOnly session cookie to the backend, avoiding browser cross-origin cookie restrictions.

Authentication routes:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`

Super administrators manage account roles at `/admin/users`.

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

The current UI uses demonstration data. Connect the backend and authentication before production use.

## Authentication setup (Google + email/password)

NairobiHub uses Supabase Auth for persistent user accounts. The app supports Google OAuth and email/password registration and sign-in.

1. Create a Supabase project.
2. In Supabase, open **Authentication → Providers → Google** and enable Google. Add your Google OAuth client ID and secret from Google Cloud Console.
3. In **Authentication → URL Configuration**, set the Site URL to your production NairobiHub domain and add these redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR_NAIROBIHUB_DOMAIN/auth/callback`
   - Any Vercel preview callback URLs you intend to use.
4. Copy the Supabase Project URL and anon/publishable key into the Vercel project and local `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   The names and format are shown in `.env.example`.
5. Redeploy the Vercel project after adding the environment variables.

Email/password accounts use Supabase email confirmation settings. Configure the Supabase email templates and SMTP settings before production launch. Never expose the Supabase service-role key in browser code or a `NEXT_PUBLIC_` variable.

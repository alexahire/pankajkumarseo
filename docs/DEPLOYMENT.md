# Deployment Guide (GitHub + Netlify + Supabase)

## 1. Supabase Setup
1. Create a new project at [supabase.com](https://supabase.com).
2. Run the SQL migrations in order in the **SQL Editor** (or via `supabase db push`):
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_seed_defaults.sql`
3. Deploy the WhatsApp webhook Edge Function:
   ```bash
   supabase functions deploy whatsapp-webhook --no-verify-jwt
   supabase secrets set WHATSAPP_VERIFY_TOKEN=your_verify_token WHATSAPP_ACCESS_TOKEN=your_meta_token
   ```
4. In **Authentication -> URL Configuration**, add your production URL (`https://attendance.yourdomain.com`) to **Site URL** and **Redirect URLs**.

## 2. GitHub & Netlify Setup
1. Push this repository to GitHub (`.env` is gitignored; never commit secrets).
2. In Netlify, click **Add new site -> Import an existing project** and select your GitHub repo.
3. Build settings (auto-detected from `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add Environment Variables in Netlify:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_NAME=WorkforceHub`
   - `VITE_APP_TIMEZONE=Asia/Kolkata`
   - `VITE_ENABLE_DEMO_MODE=false`

`netlify.toml` excludes only `VITE_APP_NAME` and `VITE_APP_TIMEZONE` from Netlify's secret scanning because the app name and time zone are public and already appear in the repository. Secret scanning remains enabled for other variables. Never put credentials in `VITE_` variables.

## 3. Custom Subdomain (`attendance.yourdomain.com`)
1. In Netlify **Domain management -> Add a domain**, enter `attendance.yourdomain.com`.
2. Add a `CNAME` record in your DNS provider:
   - **Host/Name**: `attendance`
   - **Target**: `<your-site-name>.netlify.app`
3. Enable **HTTPS (Let's Encrypt)** in Netlify once DNS propagates.

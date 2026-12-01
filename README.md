# StratAtlas

The atlas of 278 strategy and project-management frameworks: why, when, where and how to use each one, formula explanations, and Excel + Word templates with working formulas. Also includes a daily blog, a forum, a careers board, a paid marketplace (₹199 standard / ₹499 pinned, 72 hours) and an admin panel.

Owned by **Endoxous International Private Limited** · live at **https://stratatlas.info**

## Stack

| Part | Technology |
|---|---|
| Website | Static HTML/JS in `public/` (Three.js, SheetJS, JSZip) |
| Database, login, realtime | Supabase (Postgres + row-level security + email one-time codes) |
| Payments | Razorpay Checkout, verified by serverless functions in `api/` |
| Hosting | Vercel (static site + Node serverless functions) |
| Ad expiry | `pg_cron` job in Supabase every 10 minutes |

## Set-up

### 1. Supabase
1. Create a project in the **Endoxous International** organization (region: Mumbai `ap-south-1`).
2. Run `supabase/schema.sql` in the SQL editor.
3. Authentication → Providers → Email: enable, and turn on **email OTP** (6-digit code). Add a custom SMTP sender before launch (the built-in sender is rate-limited).
4. Authentication → URL configuration: Site URL `https://stratatlas.info`.
5. Put the project URL and publishable (anon) key in `public/config.js`.
6. After you sign in once on the site, make yourself admin:
   ```sql
   update public.profiles set is_admin = true
   where id = (select id from auth.users where email = 'YOUR-EMAIL');
   ```

### 2. Razorpay
1. Activate the Endoxous International account (KYC).
2. Settings → API Keys → generate **test** keys first, then live keys after activation.
3. Settings → Webhooks → add `https://stratatlas.info/api/webhook`, events `payment.captured` and `order.paid`, with a secret.

### 3. Vercel
1. Import this GitHub repo (no build command, output directory `public`).
2. Environment variables (see `.env.example`): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
3. Settings → Domains → add `stratatlas.info` and `www.stratatlas.info`, then add the A and CNAME records Vercel shows to GoDaddy DNS.

## Payment flow
1. Signed-in user picks a plan → `POST /api/order` creates an `ad_submissions` row (`awaiting_payment`) and a Razorpay order. The price is set on the server.
2. Razorpay Checkout → `POST /api/verify` checks the HMAC signature and marks the row `paid` (the webhook does the same as a backup).
3. User downloads the ad template, fills it, uploads it → row becomes `pending`.
4. Admin approves → `published`, `expires_at = now + 72h`. The cron job marks it `expired` afterwards.

## Legal pages
`public/terms.html`, `privacy.html`, `refunds.html`, `contact.html`. Fill in the highlighted company details and have them reviewed before going live. Razorpay checks these pages during activation.

## Local preview
Serve `public/` with any static server. Without Supabase settings in `config.js`, the app runs in browser-only preview mode.

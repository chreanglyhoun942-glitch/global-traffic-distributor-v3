# Global Traffic Distributor V3 (Vercel + Supabase)

## អ្វីដែលមាន
- Dark Premium responsive dashboard
- Supabase email/password sign-in
- Campaign create/list, schedule queue
- Server-side publishing adapters: Facebook Pages, Pinterest Pins, Reddit link posts, LinkedIn article posts
- Vercel Cron endpoint `/api/cron` (every 5 minutes; hosting-plan support/limits may apply)
- Social tokens are stored in a server-only table; client cannot read these tables.
- UTM/GA4 visitor analytics is not yet connected. Dashboard counts only API publishing results, not website visitors.

## 1) Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `supabase-schema.sql`.
3. Open Authentication > Users and create your admin user. Do not enable public sign-up.
4. Copy Project URL, publishable key (or anon key), and service_role/secret key.
5. Put URL, anon key, and service role key into Vercel environment variables. Never put service role key in `public/index.html`.

## 2) Vercel deploy using Android
1. Extract this ZIP on your phone.
2. Upload the project folder to a private GitHub repository (GitHub mobile website can upload files; GitHub app can also be used).
3. Open Vercel and import that GitHub repository.
4. In Project Settings > Environment Variables add:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CRON_SECRET` (long random secret)\n   - `TOKEN_ENCRYPTION_KEY` (a different long random secret, 32+ characters)
   - optional `LINKEDIN_VERSION` and `REDDIT_USER_AGENT`
5. Redeploy after adding variables.
6. Add/assign your custom domain `smarttech.theblendhub.com` in Vercel Domains and update DNS records exactly as Vercel instructs. Do not delete existing DNS records until you know which project currently serves the domain.
7. Open the deployed site and sign in using the Supabase admin user.

## 3) Official platform app setup
Each platform requires its own developer app, OAuth/permissions review as applicable, and valid access tokens. The app does not bypass platform approval.
- Facebook: Page ID + Page Access Token with `pages_manage_posts` (and required Page permissions).
- Pinterest: OAuth access token with board/pin read/write scopes, Board ID, and a public image URL for each Pin.
- Reddit: OAuth access token authorized for the target subreddit; follow Reddit API terms and subreddit rules.
- LinkedIn: access token with `w_member_social` or approved organization posting permission; author URN.
- X is intentionally not included because current developer pricing is usage-based.
Tokens are pasted into the secure connection form, encrypted by the app using AES-256-GCM, and stored in a server-only Supabase table. Keep `TOKEN_ENCRYPTION_KEY` private and backed up; if it is lost, saved tokens must be reconnected. Use only tokens you control; revoke them if exposed.

## 4) Scheduler
`vercel.json` calls `/api/cron` every 5 minutes. Vercel Cron availability and frequency depend on the current plan. If your existing host does not support Vercel Functions/Cron, deploy the `/api` functions on a compatible serverless host or adapt the scheduler to your host's cron service.
The cron endpoint requires `Authorization: Bearer <CRON_SECRET>`.

## Important limitations
- No social API can guarantee a country-specific audience for organic posts.
- Pinterest requires an image URL for the Pin adapter in this version.
- Instagram, Threads, X, Telegram and WhatsApp are not auto-published by this release; only the four listed official adapters are enabled.
- The first version uses manually supplied OAuth access tokens rather than a full OAuth connect-button flow. Keep tokens private and refresh/reconnect them when they expire.
- Publishing can fail if the platform app lacks access, token expires, media/URL is invalid, or account permissions are missing.
- Test with one controlled account before scheduling public campaigns.

# Deploying Penmark to Vercel

Penmark is built to deploy cleanly on Vercel: it's a standard Next.js app with
**no local filesystem dependency** — the database and uploaded photos both live
in Supabase. Follow these steps once.

---

## 1. Set up the database (one time)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.

This creates the four tables (`tests`, `questions`, `submissions`, `answers`),
enables Row Level Security, and creates the private `submissions` storage bucket
for handwritten photos.

> Penmark only talks to Supabase from the server using the **service-role key**,
> which bypasses RLS. The anon key can't read or write your data — by design.

## 2. Push the code to GitHub

```bash
git init && git add -A && git commit -m "Penmark"
gh repo create penmark --private --source=. --push   # or push manually
```

## 3. Import into Vercel

1. [vercel.com/new](https://vercel.com/new) → import the repo.
2. Framework preset: **Next.js** (auto-detected). No build settings to change.
3. Add these **Environment Variables** (Production + Preview):

   | Key | Value |
   |---|---|
   | `TUTOR_PASSWORD` | your private login password |
   | `SESSION_SECRET` | a long random string |
   | `SUPABASE_URL` | `https://YOUR-PROJECT.supabase.co` |
   | `SUPABASE_ANON_KEY` | your anon public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | your service-role secret |
   | `OPENROUTER_API_KEY` | *(optional)* enables AI assist |
   | `OPENROUTER_MODEL` | *(optional)* default `anthropic/claude-3.5-haiku` |

4. **Deploy.**

That's it — Penmark runs on Vercel's default Node runtime (Fluid Compute), with a
300s function timeout that comfortably covers photo uploads.

---

## Local development

```bash
cp .env.example .env      # fill in the same values as above
npm install
npm run dev               # http://localhost:3000
```

## Notes

- **Photos** are stored in the private `submissions` bucket and shown to the tutor
  via short-lived signed URLs — they're never publicly listable.
- **AI is optional and off** unless `OPENROUTER_API_KEY` is set, so there's no
  recurring cost by default.
- The session cookie is `httpOnly`, signed (HMAC-SHA256), and `secure` in
  production.

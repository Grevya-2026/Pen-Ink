# Penmark

**Pen to mark, in one place.** A calm, private assessment studio for a single
tutor — create tests, share one link, collect typed *and* handwritten answers,
and grade them with grace.

Built for a solo tutor (Math / Physics / Chemistry / Biology, Grades 7–12). No
multi-school, no SaaS, no third-party access — the tutor is the only admin.

---

## What it does

**For the tutor**
- Sign in with a single password.
- Compose a test: title, subject, grade, instructions, and questions with marks.
- Get a shareable `/t/<slug>` link.
- See every submission in one place with a "needs grading" flag.
- Grade per question (marks + comment), add overall feedback — totals are computed.
- Review handwritten photos inline via private, short-lived signed URLs.
- Open / close a test, or delete it.

**For students (no account)**
- Open the link, type answers and/or upload photos of handwritten work (phone
  camera supported), and submit.

**Optional AI assist** — if an OpenRouter key is set, the grading screen offers a
"Suggest with AI" button for typed answers (proposes a mark + one line; you decide).
Off by default, so there's no recurring cost.

---

## Design

Penmark uses an editorial **"ink on warm paper"** aesthetic: a Fraunces serif for
the wordmark and headings, Plus Jakarta Sans for UI, deep ink-navy with a single
restrained indigo accent, hairline dividers over heavy cards, and quiet motion.

---

## Tech stack

- **Next.js (App Router)** + TypeScript + Tailwind CSS
- **Supabase** — Postgres database + private Storage for photos
- **OpenRouter** — optional AI grading assist
- Deploys to **Vercel** with zero filesystem dependency

---

## Getting started

```bash
cp .env.example .env      # fill in Supabase keys, TUTOR_PASSWORD, SESSION_SECRET
npm install
# One-time: paste supabase/schema.sql into the Supabase SQL Editor and run it.
npm run dev               # http://localhost:3000
```

See [DEPLOY.md](DEPLOY.md) for the full Supabase + Vercel setup.

---

## Project structure

```
src/
  app/
    tutor/login/                         Tutor sign-in (public)
    tutor/(dashboard)/                   Authenticated studio
      page.tsx                           Tests list
      tests/new/                         Compose a test
      tests/[id]/                        Detail + share link + submissions
      tests/[id]/submissions/[subId]/    Grading screen
    t/[slug]/                            Public student test page
  components/Wordmark.tsx                The Penmark wordmark
  lib/
    supabase.ts                          Server-only admin client
    data.ts                              Typed data-access layer
    storage.ts                           Private photo upload + signed URLs
    auth.ts                              Password + signed session cookie
    ai.ts                                Optional OpenRouter assist
  middleware.ts                          Protects /tutor routes
supabase/schema.sql                      Run once in Supabase SQL Editor
```

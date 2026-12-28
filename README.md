# Bootcamp Learning Management Website

A supporting digital platform for a physical bootcamp: students access study
material, announcements and quizzes; faculty upload content and track
performance; an admin approves faculty accounts and issues student
registration codes.

## Status

Phases 1–6 complete: project scaffold, data models, backend APIs, auth +
faculty approval flow, materials/quizzes/announcements end-to-end, and
testing. Phase 7 (actually deploying) needs your own GitHub/Atlas/
Render/Vercel accounts — see **Deployment Guide** below for exactly what
to do once you have them.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express, MongoDB Atlas (Mongoose), JWT (HTTP-only
  cookies)
- **Deployment:** GitHub → Render (backend) + Vercel (frontend), MongoDB
  Atlas (database)

## Roles

- **Student** — registers with a bootcamp registration code; views
  materials, announcements, quizzes, and their own results.
- **Faculty** — registers via the homepage; account stays pending until
  approved by the admin. Once approved: uploads materials, creates/publishes
  quizzes, posts announcements, views student results.
- **Admin** — single account. Approves/rejects faculty registrations and
  manages registration codes.

## Local Development

### Backend

```bash
cd backend
cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET
npm install
npm run dev             # http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:5173
```

## Testing

Unit tests cover the pure logic (quiz auto-grading and the answer-key
stripping shown to students) without needing a live database:

```bash
cd backend
npm test
```

Everything that touches the database (auth, uploads, CRUD routes) was
verified by booting the server and checking that every route group returns
the right status code (401 unauthenticated, 404 unknown route, 400 on bad
input) — see the commit history for the exact checks. Full end-to-end
testing (real register → login → upload → quiz → announcement flow) needs
a real `MONGODB_URI`, which this environment can't reach — run the manual
checklist below once you've deployed or pointed `backend/.env` at a real
Atlas cluster:

- [ ] Admin: `npm run seed:admin`, then log in at `/admin/login`
- [ ] Admin: create a registration code
- [ ] Student: register with that code, log in, log out
- [ ] Faculty: register, confirm login is blocked ("pending approval")
- [ ] Admin: approve the faculty account
- [ ] Faculty: log in, upload a material (file + a link), publish an
      announcement
- [ ] Faculty: build a quiz with all three question types, publish it
- [ ] Student: see the material/announcement/quiz, attempt the quiz,
      confirm score and that results page updates
- [ ] Faculty: confirm the submission shows up under Student Results

## Course Content (Spoken English)

`backend/seed-content/` holds the real course material — six session decks
(Sessions 1–5 and Special Session 7, "Pronunciation & Professional English")
and five worksheets (02–05, 07) — and `backend/src/scripts/seedCourseContent.js`
loads them into a real database:

- Uploads every file in `seed-content/` to Cloudinary and creates a
  `StudyMaterial` for each, grouped by category ("Session 1" … "Session 7",
  "Worksheets").
- Creates one **published quiz per session** (6 quizzes, 57 questions total),
  mixing `mcq` / `fill_blank` / `matching` questions drawn directly from that
  session's teaching (grammar rules, tense patterns, pronunciation contrasts,
  email/professional-English conventions, etc.) rather than placeholder data.
- Posts one announcement telling students the materials/quizzes are live.

Run it once you have a real `MONGODB_URI` and `CLOUDINARY_*` keys in
`backend/.env`, **and** at least one faculty account that the admin has
approved (the script attributes the seeded content to that faculty member —
set `SEED_FACULTY_EMAIL` in `.env` if you have more than one and want a
specific one used):

```bash
cd backend
npm run seed:course
```

It's safe to re-run — it skips any material/quiz/announcement whose title
already exists rather than duplicating it.

## Deployment Guide

This repo includes `backend/render.yaml` and `frontend/vercel.json` so the
services below pick up most settings automatically — you just need
accounts on GitHub, MongoDB Atlas, Render, and Vercel (none of which I can
sign up for on your behalf).

1. Push this repository to GitHub.
2. Create a MongoDB Atlas cluster and database user; allow network access
   from Render (or 0.0.0.0/0 during setup), then copy the connection string.
3. **Backend on Render:**
   - New Web Service → connect the GitHub repo (Render reads `render.yaml`
     automatically and sets `rootDir: backend`).
   - Fill in the env vars Render prompts for (marked `sync: false`):
     `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGINS` (the Vercel URL, added
     after step 4), and the `CLOUDINARY_*` keys.
4. **Frontend on Vercel:**
   - New Project → import the same repo → root directory `frontend`.
   - Framework preset: Vite. Set `VITE_API_URL` to the Render backend URL
     plus `/api`.
5. Update the backend's `CLIENT_ORIGINS` on Render with the Vercel domain,
   and redeploy.
6. Confirm cookies work cross-site: the backend sets the JWT cookie with
   `secure: true, sameSite: "none"` whenever `NODE_ENV=production` (see
   `backend/src/utils/token.js`), and CORS already has `credentials: true`.
7. Run `npm run seed:admin` against the production `MONGODB_URI` (locally,
   with `backend/.env` pointed at Atlas) to create the one admin account.
8. Work through the manual checklist above against the live URLs — register
   a faculty account and approve it from the admin dashboard, then run
   `npm run seed:course` (see **Course Content** above) to load the real
   Spoken English materials and quizzes.

## Project Structure

```
bootcamp-website/
├── frontend/   React app (Vite + Tailwind)
├── backend/    Express API (Mongoose + JWT)
└── README.md
```

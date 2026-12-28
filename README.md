# Bootcamp Learning Management Website

A supporting digital platform for a physical bootcamp: students access study
material, announcements and quizzes; faculty upload content and track
performance; an admin approves faculty accounts and issues student
registration codes.

## Status

Phase 1 (project setup + frontend scaffold) complete. See the task list in
the project chat for what's next.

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

## Deployment Guide

1. Push this repository to GitHub.
2. Create a MongoDB Atlas cluster and database user; allow network access
   from Render (or 0.0.0.0/0 during setup), then copy the connection string.
3. **Backend on Render:**
   - New Web Service → connect the GitHub repo → root directory `backend`.
   - Build command: `npm install`. Start command: `npm start`.
   - Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`,
     `NODE_ENV=production`, `CLIENT_ORIGINS` (the Vercel URL, added after step
     4).
4. **Frontend on Vercel:**
   - New Project → import the same repo → root directory `frontend`.
   - Framework preset: Vite. Set `VITE_API_URL` to the Render backend URL
     plus `/api`.
5. Update the backend's `CLIENT_ORIGINS` on Render with the Vercel domain,
   and redeploy.
6. Confirm cookies work cross-site: the backend must set the JWT cookie
   with `secure: true, sameSite: "none"` in production (added in Phase 3),
   and CORS `credentials: true` (already configured).
7. Test registration, login, uploads, quizzes, and announcements against
   the live deployment.

## Project Structure

```
bootcamp-website/
├── frontend/   React app (Vite + Tailwind)
├── backend/    Express API (Mongoose + JWT)
└── README.md
```

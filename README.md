# Digital Campus Notice Board — Frontend

> DCIT 323 group project · Group **G12** (Logic Devs) · replace everything in _italics_ and delete these quoted notes when you're done.

Digital Campus Notice Board is a web app where campus notices are posted, managed and browsed in one place, so students no longer miss announcements scattered across paper boards and chat groups. It is built for students and the staff or student leaders who post notices.

**Live site:** _https://…_
**Backend repo:** https://github.com/DCIT323-MULTIMEDIA-AND-WEB-DESIGN-26-27/dcit323-project-g12-backend
**Backend API (live):** _https://…_

## Team

| Name | Student ID | What I worked on |
| ---- | ---------- | ---------------- |
| Ahlijah Edgar (group leader) | 22385286 | _e.g. auth pages, protected routes_ |
| Asiedu Nana Kwame Asamani | 22368879 | Notices API helpers & TypeScript types, responsive layout & navbar, protected routes, Vercel deployment |
| Emmanuel Tettey Partey | 22402985 | _e.g. notice pages_ |
| John Kwesi Boateng | 22408668 | Frontend repo setup (Vite, TypeScript, Tailwind), folder structure, API client |
| Renny Abbey Mensah | 22304259 | _e.g. shared components, responsive layout_ |

## Tech stack

React + TypeScript (Vite), Tailwind CSS, React Router, Axios. The backend uses Express.js, TypeScript and MongoDB Atlas.

## Getting started

> These steps are marked. Test them on a fresh clone before the deadline.

```bash
git clone https://github.com/DCIT323-MULTIMEDIA-AND-WEB-DESIGN-26-27/dcit323-project-g12-frontend.git
cd dcit323-project-g12-frontend
npm install
cp .env.example .env   # then fill in the values below
npm run dev
```

**Starting work on a feature** (every team member, after the setup PR is merged):

```bash
git checkout main
git pull
npm install
git checkout -b feat/<feature>-<yourname>   # e.g. feat/login-page-ama
```

Then commit your work on that branch, push it, and open a pull request into `main` for a team-mate to review and merge.

## Environment variables

> Keep secrets out of the repo: commit a `.env.example` with the names only, never your real `.env`.

| Variable | What it's for | Example |
| -------- | ------------- | ------- |
| `VITE_API_URL` | URL of the backend API | `http://localhost:5000` |

## Features

- Sign up / log in / log out
- Protected pages for logged-in users only
- Create, view, edit and delete notices (full CRUD)
- _…_
- Responsive layout for phone, tablet and desktop

## Screenshots

_Add a few screenshots of the main pages, on desktop and on a phone._

## Deployment

Hosted on _Vercel / Netlify_. To deploy:

1. Import this repository into the host.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Set the environment variable `VITE_API_URL` to the live backend URL, then deploy.
4. Add a rewrite so refreshing a page doesn't give a 404 (Vercel: `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`; Netlify: `public/_redirects` with `/*  /index.html  200`).

---

## How we work (read this before your first commit)

**Your commits are how your contribution is measured.**

- Commit your own work, from your own GitHub account, often and with clear messages.
- Spread your work over several days; a pile of commits on the last night doesn't help you.
- Commits that only change this README, merge commits and empty commits are **not counted**.

**Use branches and pull requests. Don't push straight to `main`.**

1. Create a branch named `feat/<feature>-<your-name>`, e.g. `feat/login-page-ama`.
2. Commit your work on it and push.
3. Open a pull request into `main` that says what you did.
4. A **team-mate** reviews it and merges it. Don't merge your own pull requests.

**Never commit secrets.** `.env` files, API keys and database passwords stay out of the repo. Make sure `.env` is in your `.gitignore` before your first commit.

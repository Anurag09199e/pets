# PetWorld Production Deployment Guide (Netlify + Render + MongoDB Atlas)

## 1. Hosting Architecture

| Component | Directory | Framework | Hosting |
| --- | --- | --- | --- |
| Customer Web | `apps/web` | React 19 + Vite 8 + TypeScript (SPA) | **Netlify** (Static CDN) |
| Backend API | `apps/api` | Node.js + Express 5 + Mongoose 9 | **Render** (Web Service) |
| Database | Cloud | MongoDB Atlas | **MongoDB Atlas** |
| Mobile App | `apps/mobile` | React Native + Expo 58 | Excluded from Netlify (build via EAS) |

### Why Backend Runs on Render (Not Netlify)
`apps/api` is a long-running Express 5 server using persistent Mongoose connection pools, `SIGTERM` graceful shutdown, and `express-rate-limit` middleware. Hosting it on a dedicated Node service like **Render** preserves all existing functionality without rewriting routes into serverless functions.

---

## 2. Step 1 — Initialize Git & Push to GitHub / GitLab

Currently this workspace is **not yet a Git repository**. Before connecting Netlify or Render:

```powershell
git init
git add .
git status   # Confirm apps/api/.env is NOT listed (it is in .gitignore)
git commit -m "chore: prepare PetWorld web for Netlify deployment"
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

---

## 3. Step 2 — Prepare MongoDB Atlas

1. Log in to **MongoDB Atlas** → select your cluster.
2. Open **Network Access** → verify your cluster allows outbound IPs from Render:
   - Either add Render's static outbound IPs (paid plans), or add `0.0.0.0/0` temporarily while keeping a **strong unique database password** (recommended for Render Free tier dynamic IPs).
3. Open **Database Access** → confirm your DB user has `readWrite` permissions on the `petworld` database.
4. Keep your `MONGODB_URI` strictly in **Render Environment Variables** — never in Netlify or frontend files.

---

## 4. Step 3 — Deploy Backend API (`apps/api`) on Render

You can use [render.yaml](render.yaml) (Blueprint) or create a **Web Service** manually:

- **Root Directory:** *(leave blank — repo root)*
- **Runtime:** `Node`
- **Build Command:** `corepack enable && pnpm install --frozen-lockfile && pnpm run build:api`
- **Start Command:** `pnpm --filter @petworld/api start`
- **Health Check Path:** `/api/v1/health`

### Required Render Environment Variables
| Variable | Value / Notes |
| --- | --- |
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22` |
| `APP_VERSION` | `0.1.0` |
| `MONGODB_URI` | Your MongoDB Atlas connection string pointing to `/petworld` |
| `CORS_ORIGINS` | Exact Netlify origin(s), comma-separated, **no trailing slash** (e.g. `https://petworld-web.netlify.app`) |
| `JWT_ACCESS_SECRET` | Random secret, minimum 32 characters |
| `JWT_REFRESH_SECRET` | Different random secret, minimum 32 characters |
| `JWT_ACCESS_EXPIRES_IN` | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | `7d` |
| `RATE_LIMIT_WINDOW_MS` | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | `100` |

Once deployed, verify:
- `GET https://<your-render-service>.onrender.com/api/v1/health` → `{ "status": "ok", "database": { "status": "connected" } }`
- `GET https://<your-render-service>.onrender.com/api/v1/categories` → returns 10 categories
- `GET https://<your-render-service>.onrender.com/api/v1/products?limit=1` → returns `total: 100`

*(If using Render Free tier, note the first request after idle sleep can take ~30–50 seconds to wake up.)*

---

## 5. Step 4 — Deploy Customer Web (`apps/web`) on Netlify

1. Go to **Netlify** → **Add new site** → **Import an existing project** → choose your GitHub repo.
2. Netlify will automatically read root [netlify.toml](../../netlify.toml):
   - **Base directory:** *(blank — monorepo root)*
   - **Build command:** `pnpm run build:web`
   - **Publish directory:** `apps/web/dist`
3. Before clicking **Deploy**, add this environment variable under **Site configuration → Environment variables**:
   | Variable | Value |
   | --- | --- |
   | `VITE_API_URL` | `https://<your-render-service>.onrender.com/api/v1` *(no trailing slash)* |
4. **Never add** `MONGODB_URI`, `JWT_ACCESS_SECRET`, or `JWT_REFRESH_SECRET` to Netlify.
5. Click **Deploy site**.
6. Copy the live Netlify URL (`https://<your-site>.netlify.app`) and add it to `CORS_ORIGINS` on **Render** (then trigger a Render restart/redeploy so CORS updates).

### Note About Sub-Domain / Custom Domain
If you later connect a custom domain (e.g. `https://petworld.in`), add it to `CORS_ORIGINS` on Render as well (comma-separated: `https://your-site.netlify.app,https://petworld.in`).

---

## 6. Post-Deployment Smoke Test Checklist

- [ ] Homepage loads with all hero, banner, article, and product images (no 404s)
- [ ] Direct visit to `/shop`, `/animals`, `/adoption`, and `/products/...` works (SPA redirect active)
- [ ] Hovering/clicking **Dogs** opens the 6-column mega-menu and clicking **Fresh Meals** filters `/shop`
- [ ] Browser DevTools Network tab calls `https://<your-render-service>.onrender.com/api/v1/...` with `200 OK` (not `localhost:5000`)
- [ ] No CORS errors in Console

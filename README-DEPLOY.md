# 🚀 HR Recruitment App — Deployment Guide

**Stack:** React (Vercel) + Node.js/Express (Railway) + PostgreSQL (Supabase — already live!)

---

## Prerequisites
- [x] GitHub account → https://github.com
- [x] Railway account → https://railway.app (sign up with GitHub)
- [x] Vercel account → https://vercel.com (sign up with GitHub)

---

## Step 1 — Push Code to GitHub

Open a terminal in the project root (`hr-recruitment-app/`) and run:

```bash
git init
git add .
git commit -m "Initial commit - HR Recruitment App"
```

Then:
1. Go to https://github.com/new
2. Create a **new repository** (e.g., `hr-recruitment-app`)
3. Keep it **Private** (your .env is gitignored but still)
4. Run the commands GitHub shows you, e.g.:

```bash
git remote add origin https://github.com/YOUR_USERNAME/hr-recruitment-app.git
git branch -M main
git push -u origin main
```

---

## Step 2 — Deploy Backend on Railway

1. Go to https://railway.app → **New Project**
2. Click **Deploy from GitHub repo**
3. Select your `hr-recruitment-app` repository
4. When prompted for the **Root Directory**, set it to:
   ```
   hr-recruitment-app/backend
   ```
5. Railway will detect Node.js automatically and deploy

### Add Environment Variables in Railway
In your Railway project → **Variables** tab, add ALL these:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | *(copy from your local `.env`)* |
| `JWT_SECRET` | *(generate a new strong secret)* |
| `JWT_REFRESH_SECRET` | *(generate a new strong secret)* |
| `JWT_EXPIRES_IN` | `1h` |
| `JWT_REFRESH_EXPIRES_IN` | `7d` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | *(your Gmail)* |
| `SMTP_PASS` | *(your Gmail App Password)* |
| `FROM_EMAIL` | `noreply@hr-recruitment.com` |
| `FROM_NAME` | `HR Recruitment System` |
| `MAX_FILE_SIZE` | `5242880` |
| `UPLOAD_DIR` | `uploads/resumes` |
| `FRONTEND_URL` | *(set after Vercel deploy — step 4)* |

> **Generate strong JWT secrets** with this command:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

6. Railway will redeploy automatically after saving variables
7. **Copy your Railway URL** — it looks like: `https://hr-recruitment-backend.up.railway.app`
8. Test it: visit `https://your-railway-url.up.railway.app/health` → should return `{"status":"OK"}`

---

## Step 3 — Update Frontend with Railway URL

Edit `hr-recruitment-app/frontend/.env.production`:

```env
VITE_API_URL=https://YOUR-RAILWAY-URL.up.railway.app/api
```

Commit and push this change:
```bash
git add .
git commit -m "Set production API URL"
git push
```

---

## Step 4 — Deploy Frontend on Vercel

1. Go to https://vercel.com → **Add New Project**
2. Import your GitHub repository
3. Set the **Root Directory** to:
   ```
   hr-recruitment-app/frontend
   ```
4. Vercel auto-detects Vite — build settings should be:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**
6. **Copy your Vercel URL** — e.g., `https://hr-recruitment-app.vercel.app`

---

## Step 5 — Connect Backend CORS to Vercel

Go back to Railway → **Variables** and update:

| Variable | Value |
|---|---|
| `FRONTEND_URL` | `https://your-app.vercel.app,http://localhost:3000` |

Railway redeploys automatically.

---

## Step 6 — Test Your Live App ✅

1. Visit your Vercel URL
2. Try registering/logging in
3. Browse jobs, submit an application
4. Test admin dashboard

---

## Troubleshooting

### CORS errors in browser console
- Make sure `FRONTEND_URL` in Railway matches your Vercel URL exactly (no trailing slash)

### 401 Unauthorized errors
- Check that `JWT_SECRET` is set in Railway variables

### Database connection errors
- Verify `DATABASE_URL` in Railway matches your Supabase connection string

### React Router 404 on page refresh
- Already handled by `vercel.json` — all routes redirect to `index.html`

---

## 🔄 Future Deployments

After any code change, just:
```bash
git add .
git commit -m "Your message"
git push
```
Both Railway and Vercel watch your GitHub repo and **auto-deploy** on every push!

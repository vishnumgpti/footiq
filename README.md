# ⚽ FootIQ — Community Football App

A full-stack football community app for tracking teams, players, matches, and tournaments. Built with Next.js 15 + Tailwind CSS + PostgreSQL (Neon).

---

## 🚀 Deploy to Vercel in 5 Minutes (FREE)

### Step 1 — Get a Free Database
1. Go to **[neon.tech](https://neon.tech)** → Sign up free
2. Create a new project → name it `footiq`
3. Copy the **Connection String** (looks like `postgresql://...`)

### Step 2 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial FootIQ commit"
gh repo create footiq --public --push
# OR manually create repo on github.com and push
```

### Step 3 — Deploy on Vercel
1. Go to **[vercel.com](https://vercel.com)** → Import your GitHub repo
2. Add these **Environment Variables**:
   - `DATABASE_URL` → paste your Neon connection string
   - `JWT_SECRET` → any random secret (e.g. run `openssl rand -base64 32`)
   - `NEXT_PUBLIC_APP_URL` → your Vercel URL (e.g. `https://footiq.vercel.app`)
3. Click **Deploy** → your app is live! 🎉

### Step 4 — Initialize the Database
After deploy, visit:
```
https://your-app.vercel.app/api/init
```
This creates all the tables. You'll see `{"ok":true}`.

---

## 🏃 Run Locally

```bash
cp .env.example .env.local
# Fill in your DATABASE_URL and JWT_SECRET

npm install
npm run dev
# Open http://localhost:3000

# Initialize DB (first time only):
curl http://localhost:3000/api/init
```

---

## 📁 Project Structure

```
footiq/
├── app/
│   ├── api/
│   │   ├── init/          ← DB initialization
│   │   ├── teams/         ← GET all, POST create, [id] GET/PUT/DELETE
│   │   ├── players/       ← GET all (filter/sort), POST, [id] GET/PUT/DELETE
│   │   ├── matches/       ← GET all, POST record
│   │   ├── tournaments/   ← GET all, POST create
│   │   └── auth/          ← register, login
│   ├── dashboard/         ← Overview with stats
│   ├── teams/             ← League table + team cards
│   ├── players/           ← Player table + profiles
│   ├── matches/           ← Match feed + record form
│   ├── leaderboard/       ← Goals/Assists/Rating podium
│   └── tournaments/       ← Tournament manager
├── components/ui/
│   └── Sidebar.tsx
├── lib/
│   ├── db.ts              ← Neon PostgreSQL connection + table init
│   └── auth.ts            ← JWT helpers
└── types/index.ts
```

---

## 🛠️ API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teams` | All teams sorted by points |
| POST | `/api/teams` | Create team `{name, city, founded, color, emoji}` |
| GET | `/api/teams/:id` | Team + squad + recent matches |
| PUT | `/api/teams/:id` | Update team |
| GET | `/api/players?sort=goals&position=FW` | Filtered/sorted players |
| POST | `/api/players` | Register player `{name, position, team_id}` |
| PUT | `/api/players/:id` | Update stats `{goals, assists, matches, rating}` |
| GET | `/api/matches` | All matches with events |
| POST | `/api/matches` | Record match + events + auto-updates standings |
| GET | `/api/tournaments` | All tournaments |
| POST | `/api/tournaments` | Create tournament |
| POST | `/api/auth/register` | Register user `{name, email, password}` |
| POST | `/api/auth/login` | Login → returns JWT |
| GET | `/api/init` | Initialize database tables |

---

## 💰 Zero Cost Stack

| Service | Free Tier |
|---------|-----------|
| **Vercel** | Unlimited deploys, 100GB bandwidth/mo |
| **Neon** | 0.5 GB storage, 190 compute hours/mo |
| **GitHub** | Free public repos |

**Total monthly cost: €0** ✅

---

## ➕ Extending FootIQ

- **Player photos** → Add Cloudinary (free tier: 25GB)
- **Real-time live scores** → Add Pusher or Supabase Realtime
- **Mobile app** → Wrap in Expo/React Native
- **Auth UI** → Add `/login` and `/register` pages using the existing API


# ✅ InHealth JKN - Setup Checklist

Quick checklist to get InHealth JKN running from 0 to 100. Follow in order!

---

## 📋 Prerequisites

- [ ] Node.js 18+ installed
- [ ] Git installed
- [ ] Code editor (VS Code recommended)
- [ ] Supabase account created
- [ ] OpenAI API key obtained
- [ ] Huawei ModelArts token obtained

---

## 🚀 Step 1: Initial Setup

- [ ] Clone repository

  ```bash
  git clone https://github.com/Atmapurwa/healthkathon.git
  cd healthkathon
  ```

- [ ] Install dependencies

  ```bash
  npm install
  ```

- [ ] Install web-push for notifications
  ```bash
  npm install web-push
  ```

---

## 🗄️ Step 2: Supabase Setup

- [ ] Create new Supabase project
- [ ] Note down Project URL
- [ ] Note down anon (public) key
- [ ] Note down service_role key
- [ ] Setup Google OAuth provider in Authentication → Providers
- [ ] Add redirect URLs to Google OAuth:
  - [ ] `https://xxxxx.supabase.co/auth/v1/callback`
  - [ ] `http://localhost:3000/api/auth/callback`

---

## 🔑 Step 3: Environment Variables

- [ ] Create `.env.local` file
- [ ] Add Supabase credentials:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_KEY`
- [ ] Add AI credentials:
  - [ ] `OPENAI_API_KEY`
  - [ ] `MODELARTS_API_TOKEN`

---

## 🗃️ Step 4: Database Migrations

Run these in Supabase SQL Editor (Dashboard → SQL Editor):

- [ ] Run `20241121000000_create_embeddings_tables.sql` (RAG system)
- [ ] Verify `resources` and `embeddings` tables created
- [ ] Run `create_push_subscriptions_table.sql` (Push notifications)
- [ ] Verify `push_subscriptions` table created
- [ ] Run timezone fixes (optional but recommended):
  - [ ] `fix_generate_daily_reminders_timezone.sql`
  - [ ] `fix_get_user_medication_stats_timezone.sql`
  - [ ] `fix_timezone_reminder_generation.sql`
  - [ ] `fix_upcoming_reminders_view.sql`

---

## 🔔 Step 5: Push Notifications

- [ ] Generate VAPID keys:

  ```bash
  npx web-push generate-vapid-keys
  ```

- [ ] Add VAPID keys to `.env.local`:

  - [ ] `VAPID_PUBLIC_KEY`
  - [ ] `VAPID_PRIVATE_KEY`
  - [ ] `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (same as public key)

- [ ] Setup cron job (choose one):
  - [ ] Windows Task Scheduler (every 5 minutes)
  - [ ] Linux/Mac crontab (every 5 minutes)
  - [ ] Vercel Cron (for production)

---

## 🏃 Step 6: Run the App

- [ ] Start development server:

  ```bash
  npm run dev
  ```

- [ ] Open `http://localhost:3000` in browser
- [ ] Check for any console errors

---

## 🧪 Step 7: Testing

### Authentication

- [ ] Click "Login" button
- [ ] Login with Google OAuth
- [ ] Verify redirect to dashboard
- [ ] Check user info in sidebar

### Medications

- [ ] Go to Medications page
- [ ] Add a test medication
- [ ] Add schedule times
- [ ] Verify it appears in list

### Reminders

- [ ] Go to Reminders page
- [ ] Create reminder for 5 minutes from now
- [ ] Wait for notification to appear

### Push Notifications

- [ ] Grant notification permission when prompted
- [ ] Open DevTools → Application → Service Workers
- [ ] Verify service worker registered
- [ ] Run test script:
  ```bash
  npm run push:test
  ```
- [ ] Verify notification appears on system

### AI Chatbot (MediBot)

- [ ] Go to MediBot page
- [ ] Ask: "What medications am I taking?"
- [ ] Verify AI responds correctly
- [ ] Test RAG: "Remember that I'm allergic to penicillin"
- [ ] Ask later: "What are my allergies?"

---

## 🎯 Optional Steps

- [ ] Customize theme in settings
- [ ] Add more medications
- [ ] Test dark mode
- [ ] Test on mobile device
- [ ] Review documentation in `docs/` folder

---

## 🔧 Troubleshooting

If something doesn't work:

1. **Check .env.local** - All keys present and correct?
2. **Restart dev server** - After changing env variables
3. **Clear browser cache** - Hard refresh (Ctrl+Shift+R)
4. **Check console** - Browser DevTools for errors
5. **Check Supabase logs** - Dashboard → Logs
6. **Read docs** - See `README.md` troubleshooting section

---

## ✨ You're Done!

If all checkboxes are ticked and tests pass, your InHealth JKN app is ready! 🎉

**Next Steps:**

- Read feature documentation in `docs/` folder
- Customize the app for your needs
- Deploy to production (see README.md deployment section)

---

**Need Help?** Check [README.md](./README.md) for detailed guides or open an issue on GitHub.

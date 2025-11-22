# 🚀 InHealth JKN - Quick Reference

Fast reference for common commands and configurations.

---

## 📦 Installation

```bash
# Clone repository
git clone https://github.com/Atmapurwa/healthkathon.git
cd healthkathon

# Install dependencies
npm install

# Install web-push
npm install web-push
```

---

## 🔑 Environment Variables Template

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# AI
OPENAI_API_KEY=sk-...
MODELARTS_API_TOKEN=...

# Push Notifications (generate with: npx web-push generate-vapid-keys)
VAPID_PUBLIC_KEY=BEl62iUYgUivxIkv...
VAPID_PRIVATE_KEY=bdSiGcq9l0iyc4LNS...
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BEl62iUYgUivxIkv...
```

---

## 🏃 Run Commands

```bash
# Development
npm run dev              # Start dev server (with Turbopack)

# Production
npm run build            # Build for production
npm start                # Start production server

# Notifications
npm run push:test        # Test push notifications
npm run push:send        # Send pending notifications (cron job)

# Database
npm run seed:pdf         # Seed medication data

# Code Quality
npm run lint             # Run ESLint
```

---

## 🔔 Generate VAPID Keys

```bash
npx web-push generate-vapid-keys
```

Copy output to `.env.local`:

```env
VAPID_PUBLIC_KEY=<public key>
VAPID_PRIVATE_KEY=<private key>
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<same as public key>
```

---

## 🗄️ Database Migrations (Supabase)

Run in **Supabase Dashboard → SQL Editor**:

### 1. RAG System (Required)

```sql
-- Copy content from:
supabase/migrations/20241121000000_create_embeddings_tables.sql
```

### 2. Push Notifications (Required)

```sql
-- Copy content from:
supabase/migrations/create_push_subscriptions_table.sql
```

### 3. Timezone Fixes (Recommended)

```sql
-- Run these in order:
-- 1. fix_generate_daily_reminders_timezone.sql
-- 2. fix_get_user_medication_stats_timezone.sql
-- 3. fix_timezone_reminder_generation.sql
-- 4. fix_upcoming_reminders_view.sql
```

---

## 🔐 Get Supabase Credentials

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **URL**: Project URL
   - **anon public**: Public API key
   - **service_role**: Service role key (keep secret!)

---

## 🔑 Setup Google OAuth

1. **Supabase Dashboard** → **Authentication** → **Providers**
2. Enable **Google**
3. Create Google Cloud OAuth credentials
4. Add redirect URLs:
   - `https://xxxxx.supabase.co/auth/v1/callback`
   - `http://localhost:3000/api/auth/callback`

---

## ⏰ Setup Cron Job (Production)

### Windows (Task Scheduler)

```
Program: node
Arguments: scripts/send-push-notifications.js
Start in: C:\path\to\healthkathon
Schedule: Every 5 minutes
```

### Linux/Mac (Crontab)

```bash
crontab -e
# Add this line:
*/5 * * * * cd /path/to/healthkathon && node scripts/send-push-notifications.js
```

### Vercel (vercel.json)

```json
{
  "crons": [
    {
      "path": "/api/cron/send-notifications",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

---

## 🧪 Quick Tests

### Test Auth

```bash
# Open browser
http://localhost:3000
# Click Login → Login with Google
```

### Test Push Notifications

```bash
npm run push:test
```

### Test Service Worker

```javascript
// In browser console:
navigator.serviceWorker.ready.then((reg) =>
  reg.pushManager.getSubscription().then(console.log)
);
```

### Verify Database Tables

**Supabase Dashboard → Table Editor**, check for:

- `auth.users` (Supabase auth)
- `user_profiles` (User settings)
- `medications` (User medications)
- `medication_schedules` (Dosage schedules)
- `reminders` (Reminder instances)
- `reminder_logs` (Action history)
- `resources` (RAG knowledge base)
- `embeddings` (Vector search)
- `push_subscriptions` (Push notifications)

---

## 🔍 Common Issues

| Issue                          | Solution                                  |
| ------------------------------ | ----------------------------------------- |
| Service worker not registering | Must use HTTPS or localhost               |
| Push notifications not working | Check VAPID keys, notification permission |
| Auth callback error            | Verify OAuth redirect URLs                |
| Supabase client error          | Check env variables, restart dev server   |
| Timezone issues                | Run timezone fix migrations               |
| AI not responding              | Check API keys in .env.local              |

---

## 📂 Important Files

```
.env.local                    # Environment variables
public/sw.js                  # Service Worker
middleware.ts                 # Auth middleware
src/lib/supabase/client.ts   # Supabase browser client
src/lib/supabase/server.ts   # Supabase server client
src/hooks/use-auth.ts        # Auth hooks
```

---

## 📚 Documentation Links

- **[README.md](./README.md)** - Complete setup guide
- **[SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)** - Step-by-step checklist
- **[docs/AUTH_SYSTEM.md](./docs/AUTH_SYSTEM.md)** - Authentication guide
- **[docs/RAG_SETUP.md](./docs/RAG_SETUP.md)** - RAG system setup
- **[docs/SETUP_BACKGROUND_NOTIFICATIONS.md](./docs/SETUP_BACKGROUND_NOTIFICATIONS.md)** - Push notifications
- **[docs/MEDIBOT_USER_GUIDE.md](./docs/MEDIBOT_USER_GUIDE.md)** - AI chatbot guide

---

## 🔗 Quick Links

- **Supabase Dashboard**: https://app.supabase.com
- **OpenAI API Keys**: https://platform.openai.com/api-keys
- **Huawei Cloud**: https://www.huaweicloud.com
- **Google Cloud Console**: https://console.cloud.google.com
- **Vercel**: https://vercel.com

---

## 🆘 Get Help

- **Documentation**: Check `docs/` folder
- **Issues**: [GitHub Issues](https://github.com/Atmapurwa/healthkathon/issues)
- **README**: See [README.md](./README.md) troubleshooting section

---

**Last Updated:** November 22, 2025

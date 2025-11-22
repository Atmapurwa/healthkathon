# 🎯 InHealth JKN - Setup Flow

Visual guide showing the setup process from start to finish.

---

## 📊 Setup Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    START: Fresh Installation                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: Prerequisites                                       │
│  ✓ Node.js 18+                                              │
│  ✓ Git                                                       │
│  ✓ Code Editor                                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: Clone & Install                                    │
│  $ git clone ...                                            │
│  $ cd healthkathon                                          │
│  $ npm install                                              │
│  $ npm install web-push                                     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 3: Create Accounts                                    │
│  • Supabase (database & auth)                               │
│  • OpenAI (RAG embeddings)                                  │
│  • Huawei ModelArts (AI chatbot)                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 4: Supabase Setup                                     │
│  1. Create new project                                      │
│  2. Get API keys (URL, anon, service_role)                  │
│  3. Setup Google OAuth                                      │
│  4. Configure redirect URLs                                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 5: Environment Variables                              │
│  Create .env.local with:                                    │
│  • NEXT_PUBLIC_SUPABASE_URL                                 │
│  • NEXT_PUBLIC_SUPABASE_ANON_KEY                            │
│  • SUPABASE_SERVICE_KEY                                     │
│  • OPENAI_API_KEY                                           │
│  • MODELARTS_API_TOKEN                                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 6: Database Migrations                                │
│  Run in Supabase SQL Editor:                                │
│  1. create_embeddings_tables.sql                            │
│  2. create_push_subscriptions_table.sql                     │
│  3. fix_timezone_*.sql (optional)                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 7: Push Notifications Setup                           │
│  1. Generate VAPID keys                                     │
│  2. Add to .env.local                                       │
│  3. Setup cron job (Task Scheduler/crontab)                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 8: Run Application                                    │
│  $ npm run dev                                              │
│  Open http://localhost:3000                                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 9: Testing                                            │
│  ✓ Login with Google                                        │
│  ✓ Add medication                                           │
│  ✓ Create reminder                                          │
│  ✓ Test push notifications                                  │
│  ✓ Test AI chatbot                                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    ✅ APP READY TO USE!                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 Feature Integration Flow

### Authentication Flow

```
User → Landing Page → Click Login
  ↓
Google OAuth Consent
  ↓
Supabase Auth Callback
  ↓
Session Created → Redirect to Dashboard
```

### Medication Reminder Flow

```
User adds medication
  ↓
Set schedule times
  ↓
Database stores medication + schedules
  ↓
Cron job checks every 5 min
  ↓
Finds due reminders
  ↓
Sends push notification
  ↓
User receives notification (even if browser closed)
```

### AI Chatbot (MediBot) Flow

```
User types message
  ↓
Check for RAG context (user history)
  ↓
Fetch relevant embeddings from database
  ↓
Build prompt with context
  ↓
Send to Huawei ModelArts API
  ↓
Stream response back to user
  ↓
Save interaction (optional)
```

### RAG System Flow

```
User shares information → "I'm allergic to penicillin"
  ↓
Generate embedding using OpenAI
  ↓
Store in embeddings table (pgvector)
  ↓
Later: User asks → "What are my allergies?"
  ↓
Query vector database for similar content
  ↓
Retrieve relevant information
  ↓
Include in AI prompt
  ↓
AI responds with personalized answer
```

---

## 🗂️ Database Schema Overview

```
┌─────────────────────────┐
│      auth.users         │
│  (Supabase managed)     │
└───────────┬─────────────┘
            │
            │ user_id (foreign key)
            │
    ┌───────┴────────┬──────────────┬──────────────┬─────────────────┐
    ▼                ▼              ▼              ▼                 ▼
┌────────────┐  ┌───────────┐  ┌──────────┐  ┌─────────┐  ┌────────────────┐
│user_profiles│  │medications│  │reminders │  │resources│  │push_subscriptions│
│            │  └─────┬─────┘  └────┬─────┘  └────┬────┘  └────────────────┘
│- timezone  │        │             │             │
│- settings  │        │ medication_id│             │ resource_id
└────────────┘        │             │             │
                      ▼             │             ▼
            ┌───────────────────┐   │    ┌──────────────┐
            │medication_schedules│   │    │  embeddings  │
            │- frequency_type   │   │    │- embedding   │
            │- specific_times   │   │    │- content     │
            │- days_of_week     │   │    └──────────────┘
            └─────────┬─────────┘   │
                      │ schedule_id │
                      └─────────────┘
                            │
                            ▼
                   ┌──────────────┐
                   │reminder_logs │
                   │- action      │
                   │- timestamp   │
                   └──────────────┘
```

---

## 🔐 Environment Variables Dependencies

```
Authentication:
  NEXT_PUBLIC_SUPABASE_URL ────┐
  NEXT_PUBLIC_SUPABASE_ANON_KEY┴─→ Enables login/signup

Database Operations:
  SUPABASE_SERVICE_KEY ─→ Backend operations (medications, reminders)

AI Chatbot:
  MODELARTS_API_TOKEN ─→ Chat responses

RAG System:
  OPENAI_API_KEY ─→ Generate embeddings for personalization

Push Notifications:
  VAPID_PUBLIC_KEY ─────┐
  VAPID_PRIVATE_KEY ────┴─→ Send push notifications
  NEXT_PUBLIC_VAPID_PUBLIC_KEY ─→ Subscribe to notifications
```

---

## 🎯 Critical Path (Minimum Setup)

For a **basic working app** (without AI or push notifications):

```
1. Clone repository
   ↓
2. Install dependencies (npm install)
   ↓
3. Create Supabase project
   ↓
4. Setup Google OAuth
   ↓
5. Add to .env.local:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   ↓
6. Run: npm run dev
   ↓
7. Login and use basic features
```

**Estimated time:** 20-30 minutes

---

## 🚀 Full Setup (All Features)

For **complete functionality** (AI + Push Notifications + RAG):

```
1-6. Same as Critical Path (30 min)
   ↓
7. Run database migrations (10 min)
   ↓
8. Setup OpenAI API key (5 min)
   ↓
9. Setup Huawei ModelArts token (5 min)
   ↓
10. Generate & configure VAPID keys (10 min)
   ↓
11. Setup cron job (10 min)
   ↓
12. Test all features (15 min)
```

**Estimated time:** 85-95 minutes (1.5 hours)

---

## 🛠️ Troubleshooting Decision Tree

```
Issue?
  │
  ├─ Can't login
  │   ├─ Check Supabase keys in .env.local
  │   ├─ Verify Google OAuth setup
  │   └─ Check redirect URLs
  │
  ├─ Service Worker not working
  │   ├─ Must use HTTPS or localhost
  │   ├─ Clear browser cache
  │   └─ Check browser console
  │
  ├─ Push notifications not received
  │   ├─ Check VAPID keys match
  │   ├─ Verify notification permission granted
  │   ├─ Check cron job is running
  │   └─ Verify push_subscriptions table has data
  │
  ├─ AI chatbot not responding
  │   ├─ Check MODELARTS_API_TOKEN
  │   ├─ Check browser network tab
  │   └─ Verify API endpoint is correct
  │
  └─ RAG not working
      ├─ Check OPENAI_API_KEY
      ├─ Verify embeddings migration ran
      └─ Check resources & embeddings tables exist
```

---

## 📱 User Journey Map

```
NEW USER
  │
  ├─ 1. Lands on homepage
  │     └─ Sees features, clicks "Get Started"
  │
  ├─ 2. Login page
  │     └─ Clicks "Login with Google"
  │
  ├─ 3. Google OAuth
  │     └─ Grants permission
  │
  ├─ 4. Onboarding
  │     ├─ Notification permission request
  │     └─ Brief tutorial
  │
  ├─ 5. Dashboard
  │     └─ Overview of medications, reminders, stats
  │
  ├─ 6. Add first medication
  │     ├─ Enter medication details
  │     └─ Set schedule times
  │
  ├─ 7. Receive first reminder
  │     └─ Push notification at scheduled time
  │
  ├─ 8. Explore MediBot
  │     ├─ Ask questions about medications
  │     └─ Get personalized health advice
  │
  └─ 9. Regular usage
        ├─ Track medication adherence
        ├─ View statistics
        └─ Chat with AI for health queries
```

---

## 🎨 Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                     Browser (Frontend)                    │
│  ┌────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │  React 19  │  │  Next.js 16 │  │  Service Worker │  │
│  │ Components │  │  App Router │  │   (sw.js)       │  │
│  └────────────┘  └─────────────┘  └─────────────────┘  │
└────────┬──────────────────┬───────────────┬─────────────┘
         │                  │               │
         │ API calls        │ Auth          │ Push API
         │                  │               │
┌────────▼──────────────────▼───────────────▼─────────────┐
│              Next.js Server (Middleware/API)             │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │ API Routes  │  │ Server Actions│  │  Middleware   │ │
│  └─────────────┘  └──────────────┘  └───────────────┘ │
└────────┬──────────────────┬───────────────┬─────────────┘
         │                  │               │
         │ Queries          │ LLM API       │ Push
         │                  │               │
┌────────▼──────────────────▼───────────────▼─────────────┐
│                    External Services                     │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐ │
│  │  Supabase   │  │ Huawei       │  │  web-push     │ │
│  │ PostgreSQL  │  │ ModelArts    │  │  (VAPID)      │ │
│  │   + Auth    │  │   + OpenAI   │  │               │ │
│  └─────────────┘  └──────────────┘  └───────────────┘ │
└──────────────────────────────────────────────────────────┘
         ▲                                      │
         │ Cron Job                             │
         │ (every 5 min)                        │
         │                                      ▼
    ┌────────────────────────────────────────────────┐
    │    scripts/send-push-notifications.js          │
    │    (Background process)                        │
    └────────────────────────────────────────────────┘
```

---

## ⏱️ Time Estimates

| Task                | Beginner       | Intermediate  | Expert       |
| ------------------- | -------------- | ------------- | ------------ |
| **Prerequisites**   | 60 min         | 30 min        | 10 min       |
| Clone & Install     | 10 min         | 5 min         | 3 min        |
| Supabase Setup      | 30 min         | 15 min        | 10 min       |
| Environment Config  | 15 min         | 10 min        | 5 min        |
| Database Migrations | 20 min         | 10 min        | 5 min        |
| Push Notifications  | 30 min         | 20 min        | 10 min       |
| Testing             | 30 min         | 20 min        | 10 min       |
| **TOTAL**           | **195 min**    | **110 min**   | **53 min**   |
|                     | **(3.25 hrs)** | **(1.8 hrs)** | **(< 1 hr)** |

---

**Need detailed instructions?** See [README.md](./README.md) or [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)

**Last Updated:** November 22, 2025

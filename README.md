
# `InHealth JKN`

Aplikasi pengingat obat berbasis Agentic AI yang membantu pasien terutama lansia dan penyandang disabilitas penglihatan mengelola pengobatan secara mandiri.




## The Problem

Penggunaan obat pada lansia adalah tantangan besar dalam layanan kesehatan.
Penelitian menunjukkan 65,5% lansia tidak patuh minum obat. Dan dari 2.666 penyandang disabilitas, 66,3% tidak punya alat bantu kesehatan yang mereka butuhkan. meski 88,75% sudah terdaftar di JKN. 
Akses kesehatan ada, tapi belum benar-benar bisa digunakan. Lalu, apa solusi yang tepat untuk masalah ini?



## 🧑‍💻 Team

| **Name**                    | **Role**                                 |
|-----------------------------|------------------------------------------|
| Hasnat Ferdiananda | Lead, AI/ML Engineer, Fullstack Developer  |
| Muhamad Naufal Nabillansyah               | Fullstack Developer                          |
| Jessica Cheryl Ganda Atmadja       | Business Development      |

---
## 📋 Requirements

Before you start, make sure you have:

- ✅ **Node.js 18+** - [Download here](https://nodejs.org/)
- ✅ **npm, yarn, or pnpm** - Package manager (comes with Node.js)
- ✅ **Git** - [Download here](https://git-scm.com/)
- ✅ **Supabase Account** - [Sign up free](https://supabase.com/)
- ✅ **OpenAI API Key** - [Get one here](https://platform.openai.com/api-keys) (untuk RAG embeddings)
- ✅ **Huawei ModelArts Token** - [Get one here](https://www.huaweicloud.com/) (untuk AI chatbot)

---
### Key Features

- 💊 **Medication Management** - Kelola daftar obat dan jadwal minum
- ⏰ **Smart Reminders** - Pengingat otomatis sesuai jadwal
- 🔔 **Background Notifications** - Notifikasi tetap berjalan bahkan saat browser ditutup
- 🤖 **AI Chatbot** - Konsultasi kesehatan dengan AI
- 📊 **Statistics** - Tracking kepatuhan minum obat
- 🔐 **Authentication** - Secure login dengan Supabase

---
## 🚀 How to Run the App

### 1. Clone Repository

```bash
git clone https://github.com/Atmapurwa/healthkathon.git
cd healthkathon
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:

- Next.js 16 with App Router
- React 19
- Supabase client
- OpenAI SDK & AI SDK
- Radix UI components
- TailwindCSS
- date-fns for timezone handling
- web-push for notifications

---

## 🗄️ Supabase Configuration

### Step 1: Create Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Click **"New Project"**
3. Fill in:
   - **Name**: `InHealth JKN` (atau nama lain)
   - **Database Password**: Choose a strong password
   - **Region**: Select closest to your users (e.g., `Southeast Asia (Singapore)`)
4. Click **"Create new project"**
5. Wait 2-3 minutes for project to be ready

### Step 2: Get API Keys

1. In your project dashboard, go to **Settings** → **API**
2. Copy these values (you'll need them later):
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key
   - **service_role** key (keep this secret!)

### Step 3: Setup Google OAuth (Authentication)

1. In Supabase Dashboard, go to **Authentication** → **Providers**
2. Find **Google** and click to expand
3. Enable Google provider
4. Follow Supabase's guide to:
   - Create Google Cloud project
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URIs:
     - `https://xxxxx.supabase.co/auth/v1/callback`
     - `http://localhost:3000/api/auth/callback` (for local dev)
5. Copy **Client ID** and **Client Secret** to Supabase

---

## 🔑 Environment Variables

### Create Environment File

```env
# ========================
# SUPABASE CONFIGURATION
# ========================
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
SUPABASE_SERVICE_KEY=your-service-role-key-here

# ========================
# AI & LLM CONFIGURATION
# ========================
# OpenAI API Key (for RAG embeddings)
OPENAI_API_KEY=sk-your-openai-api-key-here

# Huawei ModelArts (for AI chatbot)
MODELARTS_API_TOKEN=your-modelarts-token-here

# ========================
# PUSH NOTIFICATIONS
# ========================
# Will be generated in Step 6
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
```

---

## 🗃️ Database Setup

You need to run several migrations to set up all database tables and functions.

### Step 1: Core Medication Tables

Supabase automatically creates authentication tables. For medications and reminders, we'll run migrations.

### Step 2: RAG System (Embeddings)

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Click **"New Query"**
3. Open `supabase/migrations/20241121000000_create_embeddings_tables.sql`
4. Copy entire content and paste in SQL Editor
5. Click **"Run"**
6. Verify tables created:
   - Go to **Table Editor**
   - Check for `resources` and `embeddings` tables

### Step 3: Push Notifications Table

1. In **SQL Editor**, create new query
2. Open `supabase/migrations/create_push_subscriptions_table.sql`
3. Copy and paste content
4. Click **"Run"**
5. Verify `push_subscriptions` table exists

### Step 4: Timezone Fixes (Important!)

Run these migrations in order to fix timezone handling:

```sql
-- Run these one by one in SQL Editor:

-- 1. Fix generate daily reminders
-- Content from: fix_generate_daily_reminders_timezone.sql

-- 2. Fix get user medication stats
-- Content from: fix_get_user_medication_stats_timezone.sql

-- 3. Fix timezone reminder generation
-- Content from: fix_timezone_reminder_generation.sql

-- 4. Fix upcoming reminders view
-- Content from: fix_upcoming_reminders_view.sql
```

### Step 5: Verify Database Setup

In **Table Editor**, you should see:

**Core Tables:**

- ✅ `auth.users` (Supabase auth, created automatically)
- ✅ `user_profiles` (User settings and preferences)

**Medication Management:**

- ✅ `medications` (Medication list per user)
- ✅ `medication_schedules` (Dosage schedules and frequency)
- ✅ `reminders` (Individual reminder instances)
- ✅ `reminder_logs` (Reminder action history)

**AI & RAG System:**

- ✅ `resources` (User knowledge base for RAG)
- ✅ `embeddings` (Vector embeddings for semantic search)

**Push Notifications:**

- ✅ `push_subscriptions` (Browser push notification subscriptions)

---

## 🔔 Push Notifications Setup

Enable background notifications that work even when browser is closed!

### Step 1: Install web-push

```bash
npm install web-push
```

### Step 2: Generate VAPID Keys

```bash
npx web-push generate-vapid-keys
```

Output will look like:

```
=======================================

Public Key:
BEl62iUYgUivxIkv69yViEuiBIa-Ib27SPostt7VvOlnFnwxnM...

Private Key:
bdSiGcq9l0iyc4LNSPjBzV-Tm8xyS6kpN8I5mNH4hSI...

=======================================
```

### Step 3: Add VAPID Keys to .env.local

```env
# Add to your .env.local:
VAPID_PUBLIC_KEY=BEl62iUYgUivxIkv69yViEuiBIa-Ib27SPostt7VvOlnFnwxnM...
VAPID_PRIVATE_KEY=bdSiGcq9l0iyc4LNSPjBzV-Tm8xyS6kpN8I5mNH4hSI...
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BEl62iUYgUivxIkv69yViEuiBIa-Ib27SPostt7VvOlnFnwxnM...
```

**Note:** Public key must be the same for both `VAPID_PUBLIC_KEY` and `NEXT_PUBLIC_VAPID_PUBLIC_KEY`

### Step 4: Setup Cron Job (for Production)

Notifications need a script to run every 5 minutes.

#### For Windows (Task Scheduler):

1. Open **Task Scheduler**
2. Click **Create Basic Task**
3. Name: `InHealth Push Notifications`
4. Trigger: **Daily**, repeat every **5 minutes**
5. Action: **Start a program**
   - Program/script: `node`
   - Add arguments: `scripts/send-push-notifications.js`
   - Start in: `C:\path\to\healthkathon`

#### For Linux/Mac (Cron):

```bash
crontab -e
```

Add this line:

```cron
*/5 * * * * cd /path/to/healthkathon && node scripts/send-push-notifications.js >> /var/log/push-notifications.log 2>&1
```

#### For Development (Manual):

```bash
# Run manually to test
npm run push:send
```

### Step 5: Verify Service Worker

1. Start dev server: `npm run dev`
2. Open browser (Chrome/Edge recommended)
3. Open **DevTools** (F12) → **Application** tab
4. Click **Service Workers** in sidebar
5. Verify `sw.js` is registered and activated

**📖 Full Documentation:**

- [docs/SETUP_BACKGROUND_NOTIFICATIONS.md](./docs/SETUP_BACKGROUND_NOTIFICATIONS.md) - Complete guide
- [docs/PUSH_NOTIFICATIONS_README.md](./docs/PUSH_NOTIFICATIONS_README.md) - Quick reference

---

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Available Scripts

```bash
# Development
npm run dev              # Start dev server with Turbopack

# Build
npm run build            # Build for production
npm start                # Start production server

# Push Notifications
npm run push:test        # Test push notification setup
npm run push:send        # Send pending notifications (for cron)

# Database
npm run seed:pdf         # Seed PDF medication data

# Code Quality
npm run lint             # Run ESLint
```

---
## 🎥 Pitch & Demo

- **Video**: [Watch here](https://youtu.be/0a_NTM_vOgY)  

---
## Authors

- [@hasnat5](https://www.github.com/hasnat5)
- [@Vastuolu](https://github.com/Vastuolu)


## 📞 Support
For questions, issues, or feedback:
- Open an issue on GitHub
- Contact the team through the repository

**Built with ❤️ for accessibility and inclusion by Atmapurwa Team**
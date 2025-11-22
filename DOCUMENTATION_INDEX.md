# 📚 InHealth JKN - Documentation Index

Complete guide to all documentation available for InHealth JKN.

---

## 🚀 Getting Started (Start Here!)

### For First-Time Users

1. **[README.md](./README.md)**

   - 📖 Complete setup guide from 0 to working app
   - Detailed instructions for all components
   - Troubleshooting section
   - **START HERE** if you want comprehensive information

2. **[SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)**

   - ✅ Step-by-step checklist with checkboxes
   - Follow in order to avoid missing steps
   - **START HERE** if you prefer a structured approach

3. **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)**

   - ⚡ All commands and configs in one place
   - Quick copy-paste reference
   - **START HERE** if you just need commands

4. **[SETUP_FLOW.md](./SETUP_FLOW.md)**

   - 📊 Visual flowcharts and diagrams
   - Architecture overview
   - **START HERE** if you're a visual learner

5. **[FAQ.md](./FAQ.md)**
   - ❓ Common questions and answers
   - Troubleshooting tips
   - **START HERE** if you have specific questions

---

## 🔧 Configuration Files

### Essential Configuration

- **[.env.example](./.env.example)**

  - Template for environment variables
  - Detailed comments explaining each variable
  - Copy to `.env.local` and fill in your values

- **[package.json](./package.json)**
  - Dependencies list
  - Available npm scripts
  - Project metadata

### Next.js Configuration

- **[next.config.ts](./next.config.ts)** - Next.js settings
- **[tsconfig.json](./tsconfig.json)** - TypeScript configuration
- **[tailwind.config.ts](./tailwind.config.ts)** - Tailwind CSS settings
- **[eslint.config.mjs](./eslint.config.mjs)** - ESLint rules
- **[middleware.ts](./middleware.ts)** - Auth middleware (route protection)

---

## 📖 Feature Documentation

### Authentication System

- **[docs/AUTH_SYSTEM.md](./docs/AUTH_SYSTEM.md)**
  - How authentication works
  - Google OAuth setup
  - Protected routes
  - Session management
  - Security features

### Push Notifications

- **[docs/SETUP_BACKGROUND_NOTIFICATIONS.md](./docs/SETUP_BACKGROUND_NOTIFICATIONS.md)**

  - Complete setup guide (15-20 minutes)
  - Step-by-step with screenshots
  - Troubleshooting section

- **[docs/PUSH_NOTIFICATIONS_README.md](./docs/PUSH_NOTIFICATIONS_README.md)**

  - Quick reference
  - API documentation
  - Testing guide

- **[docs/BACKGROUND_NOTIFICATIONS_GUIDE.md](./docs/BACKGROUND_NOTIFICATIONS_GUIDE.md)**

  - Advanced topics
  - How it works internally
  - Customization options

- **[NOTIFICATION_SYSTEM.md](./NOTIFICATION_SYSTEM.md)**

  - Notification architecture
  - System design
  - Technical details

- **[NOTIFICATION_GUIDE.md](./NOTIFICATION_GUIDE.md)**
  - Usage patterns
  - Best practices

### AI Chatbot (MediBot)

- **[docs/MEDIBOT_README.md](./docs/MEDIBOT_README.md)**

  - MediBot overview
  - Features and capabilities
  - Architecture

- **[docs/MEDIBOT_USER_GUIDE.md](./docs/MEDIBOT_USER_GUIDE.md)**

  - How to use MediBot
  - Example prompts
  - Tips and tricks

- **[docs/MEDIBOT_QUICK_START.md](./docs/MEDIBOT_QUICK_START.md)**

  - Fast setup guide
  - Getting started in 5 minutes

- **[docs/MEDIBOT_IMPLEMENTATION_SUMMARY.md](./docs/MEDIBOT_IMPLEMENTATION_SUMMARY.md)**

  - Technical implementation details
  - Code structure
  - API integration

- **[docs/MEDIBOT_AGENT.md](./docs/MEDIBOT_AGENT.md)**
  - AI agent architecture
  - How MediBot thinks and responds

### RAG System (AI Memory)

- **[docs/RAG_SETUP.md](./docs/RAG_SETUP.md)**

  - Quick setup guide
  - Database migration
  - Environment variables

- **[docs/RAG_IMPLEMENTATION.md](./docs/RAG_IMPLEMENTATION.md)**

  - How RAG works
  - Technical details
  - Vector embeddings

- **[docs/RAG_SUMMARY.md](./docs/RAG_SUMMARY.md)**

  - Overview and benefits
  - Use cases

- **[docs/RAG_QUICK_REFERENCE.md](./docs/RAG_QUICK_REFERENCE.md)**

  - Quick commands
  - API reference

- **[docs/RAG_CHECKLIST.md](./docs/RAG_CHECKLIST.md)**
  - Setup checklist
  - Verification steps

### Database & Migrations

- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)**

  - Complete database schema reference
  - All tables with field descriptions
  - Relationships and foreign keys
  - RLS policies and security
  - Common queries and examples
  - Best practices

- **[docs/MIGRATION_GUIDE.md](./docs/MIGRATION_GUIDE.md)**

  - How to run migrations
  - Database setup
  - Schema overview

- **[docs/README_FIX_TIMEZONE.md](./docs/README_FIX_TIMEZONE.md)**

  - Timezone issues and fixes
  - Why timezone handling is important
  - How to apply fixes

- **[docs/README_FIX_UPCOMING_REMINDERS.md](./docs/README_FIX_UPCOMING_REMINDERS.md)**
  - Reminder system fixes
  - Troubleshooting reminders

### PDF Features

- **[docs/PDF_SETUP.md](./docs/PDF_SETUP.md)**

  - PDF parsing setup
  - Reading medication information from PDFs

- **[docs/PDF_QUICK_START.md](./docs/PDF_QUICK_START.md)**
  - Quick guide to PDF features

---

## 🗃️ Database

### SQL Migrations

Located in `supabase/migrations/`:

1. **[20241121000000_create_embeddings_tables.sql](./supabase/migrations/20241121000000_create_embeddings_tables.sql)**

   - Creates RAG system tables
   - `resources` and `embeddings` tables
   - Vector similarity search function

2. **[create_push_subscriptions_table.sql](./supabase/migrations/create_push_subscriptions_table.sql)**

   - Push notification subscriptions table
   - RLS policies

3. **Timezone Fixes:**
   - `fix_generate_daily_reminders_timezone.sql`
   - `fix_get_user_medication_stats_timezone.sql`
   - `fix_timezone_reminder_generation.sql`
   - `fix_upcoming_reminders_view.sql`

---

## 🛠️ Scripts

Located in `scripts/`:

- **[send-push-notifications.js](./scripts/send-push-notifications.js)**

  - Cron job script
  - Sends pending notifications every 5 minutes
  - Run with: `npm run push:send`

- **[test-push.js](./scripts/test-push.js)**

  - Test push notification setup
  - Verifies VAPID keys and subscriptions
  - Run with: `npm run push:test`

- **[seed-pdf.ts](./scripts/seed-pdf.ts)**
  - Seeds medication data from PDFs
  - Run with: `npm run seed:pdf`

---

## 🏗️ Architecture & Implementation

### Completion Status

- **[docs/IMPLEMENTATION_COMPLETE.md](./docs/IMPLEMENTATION_COMPLETE.md)**
  - Complete features list
  - Implementation status
  - What's working vs what's planned

---

## 📁 Code Structure

### Important Directories

```
src/
├── app/                 # Next.js pages and API routes
├── components/          # React components
│   ├── ai-elements/    # AI-related UI
│   ├── core/           # Core app components
│   ├── landing/        # Landing page
│   ├── medications/    # Medication components
│   └── ui/             # Reusable UI components
├── lib/                # Utilities and services
│   ├── actions/        # Server actions
│   ├── ai/             # AI utilities
│   ├── auth/           # Auth helpers
│   ├── services/       # Business logic
│   ├── supabase/       # Supabase clients
│   ├── types/          # TypeScript types
│   └── utils/          # Helper functions
├── hooks/              # Custom React hooks
└── contexts/           # React contexts
```

---

## 🎯 Quick Navigation by Task

### I want to...

| Task                            | Documentation                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| **Setup the app from scratch**  | [README.md](./README.md) or [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md)             |
| **Find a specific command**     | [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)                                         |
| **Understand the architecture** | [SETUP_FLOW.md](./SETUP_FLOW.md)                                                   |
| **Understand database schema**  | [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)                                         |
| **Setup push notifications**    | [docs/SETUP_BACKGROUND_NOTIFICATIONS.md](./docs/SETUP_BACKGROUND_NOTIFICATIONS.md) |
| **Setup AI chatbot**            | [docs/MEDIBOT_QUICK_START.md](./docs/MEDIBOT_QUICK_START.md)                       |
| **Setup RAG system**            | [docs/RAG_SETUP.md](./docs/RAG_SETUP.md)                                           |
| **Configure authentication**    | [docs/AUTH_SYSTEM.md](./docs/AUTH_SYSTEM.md)                                       |
| **Fix timezone issues**         | [docs/README_FIX_TIMEZONE.md](./docs/README_FIX_TIMEZONE.md)                       |
| **Troubleshoot problems**       | [FAQ.md](./FAQ.md)                                                                 |
| **Deploy to production**        | [README.md](./README.md) → Deployment section                                      |
| **Contribute to the project**   | [README.md](./README.md) → Contributing section                                    |

---

## 📝 Document Status Legend

- ✅ **Complete** - Fully documented and tested
- 🚧 **In Progress** - Being worked on
- 📋 **Planned** - On the roadmap
- ❌ **Not Applicable** - Not needed for this project

### Current Status

| Document                               | Status      | Last Updated |
| -------------------------------------- | ----------- | ------------ |
| README.md                              | ✅ Complete | Nov 22, 2025 |
| SETUP_CHECKLIST.md                     | ✅ Complete | Nov 22, 2025 |
| QUICK_REFERENCE.md                     | ✅ Complete | Nov 22, 2025 |
| SETUP_FLOW.md                          | ✅ Complete | Nov 22, 2025 |
| FAQ.md                                 | ✅ Complete | Nov 22, 2025 |
| docs/AUTH_SYSTEM.md                    | ✅ Complete | Nov 22, 2025 |
| docs/SETUP_BACKGROUND_NOTIFICATIONS.md | ✅ Complete | Nov 22, 2025 |
| docs/RAG_SETUP.md                      | ✅ Complete | Nov 21, 2024 |
| docs/MEDIBOT_USER_GUIDE.md             | ✅ Complete | Nov 2024     |
| All other docs                         | ✅ Complete | Various      |

---

## 🔄 Keeping Documentation Updated

When making changes to the codebase:

1. **Update README.md** if setup process changes
2. **Update QUICK_REFERENCE.md** if commands change
3. **Update feature docs** if feature behavior changes
4. **Update FAQ.md** if common issues arise
5. **Update SETUP_FLOW.md** if architecture changes

---

## 🆘 Still Can't Find What You Need?

1. **Search in docs/** - Use file search for keywords
2. **Check the code** - Code is well-commented
3. **Open an issue** - [GitHub Issues](https://github.com/Atmapurwa/healthkathon/issues)
4. **Ask in discussions** - [GitHub Discussions](https://github.com/Atmapurwa/healthkathon/discussions)

---

## 📖 Reading Order Recommendations

### For Developers (New to Project)

1. README.md (overview)
2. SETUP_CHECKLIST.md (setup)
3. SETUP_FLOW.md (architecture)
4. Feature-specific docs as needed

### For Users (Just Want to Use It)

1. SETUP_CHECKLIST.md (setup)
2. QUICK_REFERENCE.md (common tasks)
3. FAQ.md (troubleshooting)
4. docs/MEDIBOT_USER_GUIDE.md (using AI)

### For Contributors (Want to Help)

1. README.md (overview)
2. SETUP_FLOW.md (architecture)
3. docs/IMPLEMENTATION_COMPLETE.md (what's done)
4. Code in `src/` (implementation)

---

**Made with ❤️ for Healthkathon 2025**

**Last Updated:** November 22, 2025

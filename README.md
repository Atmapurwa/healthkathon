# InHealth JKN - Healthkathon Project

InHealth JKN adalah aplikasi pengingat minum obat dengan fitur notifikasi background yang canggih.

## ✨ Features

- 💊 **Medication Management** - Kelola daftar obat dan jadwal minum
- ⏰ **Smart Reminders** - Pengingat otomatis sesuai jadwal
- 🔔 **Background Notifications** - Notifikasi tetap berjalan bahkan saat browser ditutup
- 🤖 **AI Chatbot** - Konsultasi kesehatan dengan AI
- 📊 **Statistics** - Tracking kepatuhan minum obat
- 🔐 **Authentication** - Secure login dengan Supabase

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm atau yarn
- Akun Supabase

### Installation

1. Clone repository

```bash
git clone <repository-url>
cd healthkathon
```

2. Install dependencies

```bash
npm install
```

3. Setup environment variables

```bash
cp .env.local.example .env.local
# Edit .env.local dengan konfigurasi Anda
```

4. Run development server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## 🔔 Background Notifications Setup

InHealth JKN mendukung notifikasi background yang bekerja bahkan saat browser ditutup!

### Quick Setup (15 menit):

1. Install dependency:
```bash
npm install web-push
```

2. Generate VAPID keys:
```bash
npx web-push generate-vapid-keys
```

3. Update `.env.local` dengan VAPID keys

4. Run database migration di Supabase

5. Setup cron job untuk menjalankan `npm run push:send` setiap 5 menit

**📖 Dokumentasi Lengkap:**
- [IMPLEMENTATION_COMPLETE.md](./IMPLEMENTATION_COMPLETE.md) - Start here!
- [SETUP_BACKGROUND_NOTIFICATIONS.md](./SETUP_BACKGROUND_NOTIFICATIONS.md) - Panduan lengkap
- [PUSH_NOTIFICATIONS_README.md](./PUSH_NOTIFICATIONS_README.md) - Quick reference

## 📂 Project Structure

```
healthkathon/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── (core)/       # Protected pages (dashboard, reminders, etc)
│   │   ├── api/          # API routes
│   │   └── login/        # Authentication
│   ├── components/       # React components
│   │   ├── core/         # Core components (sidebar, notifications)
│   │   ├── medications/  # Medication-related components
│   │   └── ui/           # UI components (buttons, dialogs, etc)
│   ├── lib/              # Utilities and services
│   │   ├── services/     # Business logic services
│   │   ├── supabase/     # Supabase client & utilities
│   │   └── types/        # TypeScript types
│   └── hooks/            # Custom React hooks
├── public/
│   ├── sw.js             # Service Worker for background notifications
│   └── assets/           # Static assets
├── scripts/
│   ├── send-push-notifications.js  # Cron job script
│   └── test-push.js                # Testing script
└── supabase/
    └── migrations/       # Database migrations
```

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start development server

# Build
npm run build            # Build for production
npm start                # Start production server

# Push Notifications
npm run push:test        # Test push notification setup
npm run push:send        # Send push notifications (for cron)

# Database
npm run seed:pdf         # Seed PDF data

# Code Quality
npm run lint             # Run ESLint
```

## 🔧 Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **UI:** React 19, Radix UI, Tailwind CSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage)
- **AI:** OpenAI SDK, AI SDK
- **Notifications:** Service Worker API, Push API
- **Date/Time:** date-fns, date-fns-tz

## 🌐 Environment Variables

Required environment variables (see `.env.local.example`):

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=

# VAPID (for push notifications)
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

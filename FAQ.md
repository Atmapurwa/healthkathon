# ❓ InHealth JKN - Frequently Asked Questions (FAQ)

Common questions and answers about setting up and using InHealth JKN.

---

## 🚀 Getting Started

### Q: I'm new to web development. Can I still set this up?

**A:** Yes! The README.md provides step-by-step instructions. Start with [SETUP_CHECKLIST.md](./SETUP_CHECKLIST.md) which breaks everything down into small, manageable steps. Estimated time for beginners: 3-4 hours.

### Q: What's the minimum setup to get the app working?

**A:** You need:

1. Node.js installed
2. Supabase account (free tier is fine)
3. Google OAuth configured
4. Basic environment variables set

This gives you login and basic medication management. AI and push notifications are optional.

### Q: Do I need to pay for any services?

**A:** Free tiers are available for:

- **Supabase** - Up to 500MB database, 50,000 monthly active users
- **OpenAI** - Pay per use, very cheap for personal use ($0.0001/1K tokens for embeddings)
- **Huawei ModelArts** - Check their pricing page
- **Vercel** - Free hobby tier for hosting

For personal/testing use, you can likely stay within free tiers.

---

## 🗄️ Supabase & Database

### Q: Which Supabase region should I choose?

**A:** Choose the region closest to your users:

- **Asia Pacific:** Singapore (ap-southeast-1)
- **North America:** US East (us-east-1)
- **Europe:** Ireland (eu-west-1)

### Q: Do I need to create database tables manually?

**A:** No! Just run the SQL migrations in Supabase Dashboard → SQL Editor. The migrations create all necessary tables, indexes, and functions automatically.

**Tables created:**

- Core: `user_profiles`
- Medications: `medications`, `medication_schedules`, `reminders`, `reminder_logs`
- AI: `resources`, `embeddings`
- Notifications: `push_subscriptions`

### Q: What if I get "relation does not exist" error?

**A:** This means a migration didn't run properly. Go to Supabase Dashboard → SQL Editor and run the migration again. Make sure to run them in order:

1. `create_embeddings_tables.sql`
2. `create_push_subscriptions_table.sql`
3. Timezone fixes (optional)

### Q: Can I use another database instead of Supabase?

**A:** Supabase is tightly integrated (auth, storage, realtime). Switching would require significant code changes. Not recommended.

---

## 🔐 Authentication

### Q: Can I use email/password instead of Google OAuth?

**A:** Yes! Supabase supports email/password auth. You'll need to:

1. Enable email provider in Supabase Dashboard
2. Update the login page to add email/password form
3. Handle signup flow

See Supabase docs for implementation.

### Q: How do I setup Google OAuth?

**A:** See README.md → Supabase Configuration → Step 3. Key steps:

1. Create Google Cloud project
2. Enable Google+ API
3. Create OAuth 2.0 credentials
4. Add redirect URLs (both Supabase and localhost)
5. Configure in Supabase Dashboard

### Q: Why am I getting "redirect_uri_mismatch" error?

**A:** Your OAuth redirect URLs don't match. Make sure you've added these in Google Cloud Console:

- `https://xxxxx.supabase.co/auth/v1/callback` (production)
- `http://localhost:3000/api/auth/callback` (development)

Replace `xxxxx` with your Supabase project ID.

---

## 🔔 Push Notifications

### Q: Do push notifications work when the browser is closed?

**A:** Yes! That's the whole point of service workers. Notifications will appear as system notifications even when:

- Browser is completely closed
- User is not on the website
- Computer is locked (but must be on)

### Q: What are VAPID keys and why do I need them?

**A:** VAPID (Voluntary Application Server Identification) keys authenticate your server when sending push notifications. They ensure only your server can send notifications to your users.

### Q: Can I use the same VAPID keys for development and production?

**A:** Yes, but it's better to use different keys for security. If you only have one app, same keys are fine.

### Q: Push notifications not working on iOS?

**A:** iOS Safari has limited PWA support. Push notifications only work on:

- iOS 16.4+ with "Add to Home Screen"
- Not in regular Safari browser

For better iOS support, consider building a native app or using services like OneSignal.

### Q: How often does the cron job check for reminders?

**A:** Every 5 minutes by default. You can change this in your cron configuration. More frequent checks = more timely notifications but more server load.

### Q: Do I need a cron job for development?

**A:** No, you can test manually with `npm run push:send`. Cron is only needed for production to automate sending notifications.

---

## 🤖 AI & Chatbot

### Q: What's the difference between OpenAI and Huawei ModelArts?

**A:**

- **OpenAI** - Used only for generating embeddings (RAG system)
- **Huawei ModelArts** - Powers the actual chatbot responses

Both are needed for full AI functionality.

### Q: Can I use a different LLM provider?

**A:** Yes! You can replace Huawei ModelArts with:

- OpenAI GPT-4
- Anthropic Claude
- Google Gemini
- Any OpenAI-compatible API

Update `src/app/api/chat/route.ts` to use your preferred provider.

### Q: What is RAG and do I need it?

**A:** RAG (Retrieval-Augmented Generation) allows the AI to remember user-specific information. Without it, the chatbot can't remember things you tell it between sessions.

**You need it if:** You want personalized, context-aware responses
**You don't need it if:** Basic chatbot is sufficient

### Q: How much does OpenAI embeddings cost?

**A:** Very cheap! `text-embedding-3-small` costs $0.02 per 1M tokens. For personal use, likely less than $1/month.

---

## 🐛 Troubleshooting

### Q: Getting "TypeError: fetch failed" error?

**A:** Usually a network or CORS issue. Check:

1. API endpoint URLs are correct
2. API keys are valid
3. Services (Supabase, OpenAI, etc.) are not down
4. CORS is configured in Supabase (usually automatic)

### Q: Service Worker not registering?

**A:** Service Workers only work on:

- `localhost` (any port)
- HTTPS domains
- NOT on HTTP with IP address (e.g., http://192.168.x.x)

For production, always use HTTPS.

### Q: My timezone is wrong in reminders?

**A:** Run the timezone fix migrations in `supabase/migrations/fix_timezone_*.sql`. These update database functions to handle timezones correctly.

### Q: "Module not found" errors?

**A:**

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Q: Changes not reflecting after updating .env.local?

**A:** Restart the dev server:

```bash
# Kill the server (Ctrl+C)
npm run dev
```

Environment variables are only read on server start.

---

## 📱 Usage & Features

### Q: Can I use this app offline?

**A:** Partially. Service Worker caches some assets, but most features need internet:

- Viewing cached data: ✅ Works offline
- Adding medications: ❌ Needs internet
- Push notifications: ❌ Needs internet
- AI chatbot: ❌ Needs internet

### Q: How accurate is the drug interaction checker?

**A:** It's powered by AI (LLM), so:

- ✅ Generally accurate for common drugs
- ⚠️ May miss rare interactions
- ❌ Not a substitute for professional medical advice

Always consult a healthcare provider for medical decisions.

### Q: Can I share my medication list with family/doctor?

**A:** Not currently built-in. Potential implementations:

1. Export to PDF (needs to be added)
2. Share account credentials (not recommended)
3. Screenshot and share (current workaround)

This is a good feature request!

### Q: Does the app track if I actually took the medication?

**A:** The app sends reminders, but tracking compliance is not fully implemented yet. You'd need to manually mark medications as taken. This could be added as a feature.

---

## 🚀 Deployment

### Q: How do I deploy to production?

**A:** Recommended: Vercel (easiest)

1. Push code to GitHub
2. Connect repo to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

See README.md → Deployment section for details.

### Q: Can I deploy to Netlify/AWS/other platforms?

**A:** Yes! The app is a standard Next.js app. Any platform that supports Next.js 16 works:

- Vercel (easiest)
- Netlify
- AWS Amplify
- Google Cloud Run
- Self-hosted with Node.js

### Q: How do I setup cron jobs in production?

**A:** Options:

1. **Vercel Cron** - Add `vercel.json` with cron config
2. **External service** - Cron-job.org, EasyCron (ping an API endpoint)
3. **Server cron** - If self-hosting, use system crontab
4. **GitHub Actions** - Scheduled workflow

See README.md → Deployment → Setup Cron Job for details.

---

## 💡 Development

### Q: How do I add a new feature?

**A:**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test locally
5. Submit a pull request

See README.md → Contributing for guidelines.

### Q: Where are the API routes?

**A:** `src/app/api/` directory. Each folder is an endpoint:

- `api/auth/` - Authentication
- `api/chat/` - AI chatbot
- `api/medications/` - Medication CRUD
- `api/reminders/` - Reminders
- `api/push/` - Push notifications

### Q: How do I customize the theme/colors?

**A:**

1. Update `src/app/globals.css` for theme colors
2. Modify `tailwind.config.ts` for Tailwind customization
3. Edit component styles directly

Uses CSS variables for theming (supports dark mode).

### Q: Can I use this as a template for other projects?

**A:** Yes! MIT license allows commercial and personal use. Please:

- Give credit if possible
- Don't remove existing license notices
- Understand there's no warranty

---

## 🔒 Security & Privacy

### Q: Is my health data secure?

**A:** Reasonably secure:

- ✅ Data encrypted in transit (HTTPS)
- ✅ Database encryption at rest (Supabase)
- ✅ Row Level Security (RLS) policies
- ✅ Authentication required
- ⚠️ Hosted on third-party (Supabase)

For ultra-sensitive data, consider self-hosting.

### Q: Who can see my data?

**A:**

- **You** - Full access via the app
- **Database admin** - Can see data in Supabase dashboard (you!)
- **Supabase** - Theoretically could access (read their privacy policy)
- **No one else** - RLS policies prevent other users from seeing your data

### Q: Can I delete my account and data?

**A:** Not currently automated. To delete:

1. Go to Supabase Dashboard
2. Table Editor → auth.users
3. Find and delete your user row
4. Related data auto-deletes (CASCADE)

Consider adding a "Delete Account" feature!

### Q: Is this HIPAA compliant?

**A:** No. This is a personal project, not a healthcare product. For HIPAA compliance you'd need:

- Business Associate Agreement with Supabase
- Audit logs
- Data backup procedures
- Security risk assessment
- Many other requirements

Don't use for production healthcare without proper compliance.

---

## 🆘 Still Need Help?

- **Documentation**: Check `docs/` folder for detailed guides
- **README**: See [README.md](./README.md) for comprehensive setup
- **Issues**: [Open an issue](https://github.com/Atmapurwa/healthkathon/issues) on GitHub
- **Discussions**: Use [GitHub Discussions](https://github.com/Atmapurwa/healthkathon/discussions) for questions

---

**Last Updated:** November 22, 2025

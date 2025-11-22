# Authentication System - InHealth

Sistem autentikasi lengkap untuk InHealth menggunakan Supabase Auth dengan Google OAuth.

## 🔐 Komponen Sistem Auth

### 1. **Middleware Protection** (`middleware.ts` & `src/lib/supabase/middleware.ts`)
- ✅ Cek autentikasi di setiap request
- ✅ Redirect otomatis ke `/login` jika belum login
- ✅ Protected routes: `/dashboard`, `/medications`, `/reminders`, `/settings`, `/medibot`, `/interactions`
- ✅ Public routes: `/`, `/login`, `/auth/*`
- ✅ Auto-redirect ke `/dashboard` jika sudah login saat akses `/login`

### 2. **Server-Side Auth Check** (`src/app/(core)/layout.tsx`)
- ✅ Double-check autentikasi di layout level
- ✅ Redirect server-side untuk keamanan ekstra

### 3. **Auth Utilities** (`src/lib/auth/utils.ts`)
Server-side helper functions:
```typescript
// Get current user
const user = await getCurrentUser()

// Require auth (redirect jika tidak login)
const user = await requireAuth('/custom-path')

// Redirect jika sudah login (untuk login page)
await redirectIfAuthenticated('/dashboard')
```

### 4. **Auth Hooks** (`src/hooks/use-auth.ts`)
Client-side React hooks:
```typescript
// Basic auth hook
const { user, loading, signOut, isAuthenticated } = useAuth()

// Require auth hook (auto-redirect)
const { user, loading } = useRequireAuth()
```

### 5. **Protected Route Component** (`src/components/core/protected-route.tsx`)
Wrapper component untuk protect pages:
```tsx
<ProtectedRoute>
  <YourPageContent />
</ProtectedRoute>
```

### 6. **App Sidebar with User Info** (`src/components/core/app-sidebar.tsx`)
- ✅ Show user avatar & info
- ✅ Logout button
- ✅ Link to settings

### 7. **Login Page with Redirect** (`src/app/login/page.tsx`)
- ✅ Google OAuth login
- ✅ Support redirect parameter
- ✅ Auto-redirect setelah login

### 8. **Auth Callback Handler** (`src/app/api/auth/callback/route.ts`)
- ✅ Handle OAuth callback
- ✅ Support redirect parameter
- ✅ Exchange code for session

## 🚀 Flow Autentikasi

### Login Flow:
```
1. User akses protected page tanpa login
   ↓
2. Middleware detect & redirect ke /login?redirect=/protected-page
   ↓
3. User klik "Login dengan Google"
   ↓
4. Google OAuth consent screen
   ↓
5. Callback ke /api/auth/callback?code=xxx&redirect=/protected-page
   ↓
6. Exchange code → create session
   ↓
7. Redirect ke original page (/protected-page)
```

### Logout Flow:
```
1. User klik "Log out" di sidebar
   ↓
2. Call supabase.auth.signOut()
   ↓
3. Clear session & cookies
   ↓
4. Redirect ke /login
```

### Auto-Redirect (Sudah Login):
```
1. User sudah login akses /login
   ↓
2. Middleware detect user ada
   ↓
3. Redirect ke /dashboard
```

## 📝 Cara Menggunakan

### Protect Server Component:
```tsx
// app/my-page/page.tsx
import { requireAuth } from '@/lib/auth/utils';

export default async function MyPage() {
  // Auto-redirect jika tidak login
  const user = await requireAuth();

  return <div>Hello {user.email}</div>;
}
```

### Protect Client Component:
```tsx
'use client';

import { useRequireAuth } from '@/hooks/use-auth';

export default function MyPage() {
  const { user, loading } = useRequireAuth();

  if (loading) return <div>Loading...</div>;

  return <div>Hello {user?.email}</div>;
}
```

### Get User Info:
```tsx
'use client';

import { useAuth } from '@/hooks/use-auth';

export default function UserProfile() {
  const { user, loading, signOut } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Not logged in</div>;

  return (
    <div>
      <p>{user.email}</p>
      <p>{user.user_metadata?.full_name}</p>
      <button onClick={signOut}>Logout</button>
    </div>
  );
}
```

### Manual Redirect Check:
```tsx
// Untuk login/signup page
import { redirectIfAuthenticated } from '@/lib/auth/utils';

export default async function LoginPage() {
  // Redirect jika sudah login
  await redirectIfAuthenticated();

  return <LoginForm />;
}
```

## 🔧 Protected Routes

Routes yang memerlukan autentikasi:
- ✅ `/dashboard` - Dashboard utama
- ✅ `/medications` - Manajemen obat
- ✅ `/reminders` - Pengingat minum obat
- ✅ `/settings` - Pengaturan akun
- ✅ `/medibot` - AI Assistant
- ✅ `/interactions` - Drug interactions

Routes yang public:
- ✅ `/` - Landing page
- ✅ `/login` - Login page
- ✅ `/auth/*` - Auth callbacks

## 🎯 Security Features

1. **Multiple Layers**:
   - Middleware (first line)
   - Server layout check (second line)
   - Client-side hooks (UX enhancement)

2. **Session Management**:
   - Auto-refresh tokens
   - Persistent session
   - Secure cookie handling

3. **Redirect Preservation**:
   - Save intended destination
   - Redirect after login
   - No loss of context

4. **Error Handling**:
   - Auth errors redirect to error page
   - Graceful fallbacks
   - Loading states

## 🧪 Testing

### Test Login:
1. Clear cookies
2. Akses `/dashboard`
3. Should redirect ke `/login?redirect=/dashboard`
4. Login dengan Google
5. Should redirect back ke `/dashboard`

### Test Logout:
1. Login terlebih dahulu
2. Klik "Log out" di sidebar
3. Should clear session & redirect ke `/login`

### Test Auto-Redirect:
1. Login terlebih dahulu
2. Akses `/login` langsung
3. Should auto-redirect ke `/dashboard`

## 📱 User Info Available

```typescript
user.id                           // User ID
user.email                        // Email address
user.user_metadata.full_name      // Full name (dari Google)
user.user_metadata.avatar_url     // Avatar URL (dari Google)
user.user_metadata.email_verified // Email verified status
user.created_at                   // Account creation date
```

## 🔮 Improvements untuk Future

1. **Session Expiry Handling**: Tampilkan pesan jika session expired
2. **Remember Me**: Option untuk persistent login
3. **Multi-Provider**: Support Facebook, Apple, Email/Password
4. **2FA**: Two-factor authentication
5. **Role-Based Access**: Admin, user, premium user
6. **Session Timeout**: Auto-logout setelah idle

---

**Sistem Auth Status**: ✅ Fully Implemented & Working
**Last Updated**: November 22, 2025

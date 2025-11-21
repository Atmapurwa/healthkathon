import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

/**
 * Check if user is authenticated
 * @returns User object if authenticated, null otherwise
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
}

/**
 * Require authentication - redirect to login if not authenticated
 * @param redirectTo - Optional path to redirect after login
 * @returns User object if authenticated
 */
export async function requireAuth(redirectTo?: string): Promise<User> {
  const user = await getCurrentUser()

  if (!user) {
    const loginUrl = redirectTo 
      ? `/login?redirect=${encodeURIComponent(redirectTo)}`
      : '/login'
    redirect(loginUrl)
  }

  return user
}

/**
 * Redirect if authenticated - useful for login/signup pages
 * @param redirectTo - Path to redirect if user is authenticated (default: /reminders)
 */
export async function redirectIfAuthenticated(redirectTo: string = '/reminders'): Promise<void> {
  const user = await getCurrentUser()

  if (user) {
    redirect(redirectTo)
  }
}

/**
 * Check if user is authenticated (for client components)
 * Use this in client components with useEffect
 */
export function useAuthCheck() {
  if (typeof window === 'undefined') return null

  // This should be used with supabase client auth
  return null
}

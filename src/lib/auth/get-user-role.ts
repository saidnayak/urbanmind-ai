import { createClient } from '@/lib/supabase/server'
import type { Profile, UserRole } from '@/lib/types/database'

/**
 * Fetches the current authenticated user's profile including their role.
 * Returns null if unauthenticated or profile not found.
 */
export async function getUserWithRole(): Promise<(Profile & { authId: string }) | null> {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) return null

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    // Fallback: return minimal profile from auth metadata
    return {
      authId: user.id,
      id: user.id,
      email: user.email ?? '',
      full_name: user.user_metadata?.full_name ?? null,
      avatar_url: user.user_metadata?.avatar_url ?? null,
      role: (user.user_metadata?.role as UserRole) ?? 'citizen',
      department: null,
      phone: null,
      bio: null,
      location_lat: null,
      location_lng: null,
      notification_preferences: { email: true, push: true, nearby_alerts: true },
      theme: 'dark',
      language: 'en',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  }

  return { ...profile, authId: user.id }
}

/**
 * Returns the role home path for redirect after login.
 */
export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin'
    case 'authority':
      return '/authority'
    case 'citizen':
    default:
      return '/citizen'
  }
}

/**
 * Returns true if the given role is allowed on the given pathname prefix.
 */
export function isRoleAllowed(role: UserRole, pathname: string): boolean {
  if (pathname.startsWith('/admin')) return role === 'admin'
  if (pathname.startsWith('/authority')) return role === 'authority' || role === 'admin'
  if (pathname.startsWith('/citizen')) return true // all authenticated roles
  return true
}

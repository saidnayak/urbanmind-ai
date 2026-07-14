import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { UserRole } from '@/lib/types/database'

// Auth pages that redirect to role home when already signed in
const AUTH_PATHS = ['/login', '/signup', '/forgot-password', '/reset-password']

// Protected path prefixes and the minimum role allowed
const PROTECTED_ROUTES: Array<{ prefix: string; roles: UserRole[] }> = [
  { prefix: '/admin', roles: ['admin'] },
  { prefix: '/authority', roles: ['authority', 'admin'] },
  { prefix: '/citizen', roles: ['citizen', 'authority', 'admin'] },
  { prefix: '/dashboard', roles: ['citizen', 'authority', 'admin'] }, // legacy route
]

function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'admin':      return '/admin'
    case 'authority':  return '/authority'
    default:           return '/citizen'
  }
}

/**
 * Refreshes the user's session cookie and enforces role-based route protection.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock-project.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'mock-anon-key',
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session — MUST be called before any redirect
  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  // ── If on an auth page and already signed in → redirect to role home ──
  if (user && AUTH_PATHS.some(p => path.startsWith(p))) {
    // Fetch role from profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role: UserRole = (profile?.role as UserRole) ?? 'citizen'
    const redirectTo = request.nextUrl.searchParams.get('redirectTo') || getRoleHomePath(role)
    const url = request.nextUrl.clone()
    url.pathname = redirectTo
    url.searchParams.delete('redirectTo')
    return NextResponse.redirect(url)
  }

  // ── Check protected routes ──
  for (const route of PROTECTED_ROUTES) {
    if (!path.startsWith(route.prefix)) continue

    // Not signed in → redirect to login
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirectTo', path)
      return NextResponse.redirect(url)
    }

    // Fetch role and check permission
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const role: UserRole = (profile?.role as UserRole) ?? 'citizen'

    if (!route.roles.includes(role)) {
      // Wrong role → redirect to their own home
      const url = request.nextUrl.clone()
      url.pathname = getRoleHomePath(role)
      return NextResponse.redirect(url)
    }

    break // matched route — allowed through
  }

  return supabaseResponse
}

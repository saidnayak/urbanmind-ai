'use client'

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard, FileText, Bell, User, Settings, PlusCircle,
  MapPin, Compass, LogOut, Menu, X, ChevronRight
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/lib/auth/auth-context"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

const NAV_ITEMS = [
  { href: '/citizen',               icon: LayoutDashboard, label: 'Dashboard',      exact: true },
  { href: '/citizen/report',        icon: PlusCircle,      label: 'Report Issue',   badge: null },
  { href: '/citizen/reports',       icon: FileText,        label: 'My Reports',     badge: null },
  { href: '/citizen/nearby',        icon: MapPin,          label: 'Nearby Alerts',  badge: null },
  { href: '/citizen/notifications', icon: Bell,            label: 'Notifications',  badge: 'unread' },
  { href: '/citizen/profile',       icon: User,            label: 'Profile',        badge: null },
  { href: '/citizen/settings',      icon: Settings,        label: 'Settings',       badge: null },
]

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { profile } = useAuth()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [unreadCount, setUnreadCount] = React.useState(0)

  React.useEffect(() => {
    if (!profile) return
    const fetchUnread = async () => {
      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id)
        .eq('read', false)
      setUnreadCount(count ?? 0)
    }
    fetchUnread()
    // Subscribe to realtime
    const channel = supabase
      .channel('citizen-notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` },
        () => setUnreadCount(c => c + 1))
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [profile])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const isActive = (item: typeof NAV_ITEMS[0]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-border/40">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-white shadow-md shadow-primary/20">
          <Compass className="size-4" />
        </div>
        <div>
          <span className="font-bold text-sm tracking-tight">UrbanMind AI</span>
          <div className="text-[9px] text-muted-foreground uppercase tracking-widest font-medium">Citizen Portal</div>
        </div>
      </div>

      {/* User chip */}
      {profile && (
        <div className="px-3 py-3 border-b border-border/40">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-card/60">
            <div className="size-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-[10px] font-bold text-white">
              {(profile.full_name ?? profile.email ?? 'U')[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{profile.full_name ?? 'Citizen'}</p>
              <p className="text-[10px] text-muted-foreground truncate">{profile.email}</p>
            </div>
            <Badge variant="default" className="shrink-0">Citizen</Badge>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          const active = isActive(item)
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 group",
                active
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <Icon className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              <span className="flex-1">{item.label}</span>
              {item.badge === 'unread' && unreadCount > 0 && (
                <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
              {active && <ChevronRight className="size-3 opacity-50" />}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-3 border-t border-border/40">
        <button onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
          <LogOut className="size-4" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-border/40 bg-card/40 backdrop-blur-sm">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="fixed inset-y-0 left-0 z-50 w-60 bg-card border-r border-border/40 lg:hidden flex flex-col"
            >
              <div className="absolute top-4 right-4">
                <button onClick={() => setMobileOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="size-5" />
                </button>
              </div>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Top Bar */}
        <header className="lg:hidden flex h-14 items-center justify-between border-b border-border/40 bg-card/40 px-4 shrink-0">
          <button onClick={() => setMobileOpen(true)} className="text-muted-foreground hover:text-foreground">
            <Menu className="size-5" />
          </button>
          <div className="flex items-center gap-2">
            <Compass className="size-4 text-primary" />
            <span className="font-bold text-sm">UrbanMind AI</span>
          </div>
          <Link href="/citizen/notifications" className="relative text-muted-foreground hover:text-foreground">
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-background">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden flex items-center border-t border-border/40 bg-card/90 backdrop-blur-sm shrink-0">
          {NAV_ITEMS.slice(0, 5).map(item => {
            const Icon = item.icon
            const active = isActive(item)
            return (
              <Link key={item.href} href={item.href}
                className={cn("flex flex-1 flex-col items-center gap-1 py-2.5 text-[9px] font-semibold uppercase tracking-wider transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                <div className="relative">
                  <Icon className="size-5" />
                  {item.badge === 'unread' && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex size-3.5 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {item.label.split(' ')[0]}
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

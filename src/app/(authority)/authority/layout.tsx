'use client'

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Activity, ShieldAlert, BarChart3, Cpu, Settings, LogOut,
  Map, Menu, X, Terminal, Radio, RefreshCw, Sun
} from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

const NAV_ITEMS = [
  { href: "/authority",            icon: Radio,        label: "Mission Control", exact: true },
  { href: "/authority/incidents",   icon: ShieldAlert,  label: "Incidents Feed" },
  { href: "/authority/analytics",   icon: BarChart3,    label: "Urban Analytics" },
  { href: "/authority/ai-agents",   icon: Cpu,          label: "AI Copilots" }
]

export default function AuthorityLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { profile } = useAuth()
  
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [sysTime, setSysTime] = React.useState("")
  const [connectionStatus, setConnectionStatus] = React.useState<"stable" | "latency" | "offline">("stable")

  React.useEffect(() => {
    const timer = setInterval(() => {
      setSysTime(new Date().toLocaleTimeString())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  const isActive = (item: typeof NAV_ITEMS[0]) => 
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-neutral-950 border-r border-neutral-800 text-neutral-200">
      {/* Brand Header */}
      <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-6 bg-red-600 rounded flex items-center justify-center animate-pulse">
            <Radio className="size-3 text-white" />
          </div>
          <span className="font-bold text-xs uppercase tracking-widest text-white">UrbanMind Command</span>
        </div>
        <div className="size-2 rounded-full bg-emerald-500 animate-ping" />
      </div>

      {/* Network / Connection widgets */}
      <div className="px-3 py-3 border-b border-neutral-900 bg-neutral-900/30 text-[10px] space-y-1">
        <div className="flex justify-between items-center text-neutral-400">
          <span>OPERATOR:</span>
          <span className="font-mono text-white truncate max-w-[120px]">{profile?.full_name || "Agent User"}</span>
        </div>
        <div className="flex justify-between items-center text-neutral-400">
          <span>SATELLITE SYNC:</span>
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <RefreshCw className="size-2.5 animate-spin" />
            SECURE
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          const active = isActive(item)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all",
                active
                  ? "bg-red-500/10 border border-red-500/30 text-red-500"
                  : "text-neutral-400 border border-transparent hover:text-white hover:bg-neutral-900"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom control parameters */}
      <div className="p-3 border-t border-neutral-800 space-y-2">
        <div className="text-[10px] font-mono text-neutral-500 space-y-0.5">
          <div>LATENCY: 14ms</div>
          <div>UTM ZONE: 18N</div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-2 rounded bg-neutral-900 border border-neutral-800 text-[10px] uppercase font-bold tracking-widest text-neutral-400 hover:text-red-400 hover:border-red-950 transition-all"
        >
          <LogOut className="size-3" />
          Terminate Session
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-950 text-neutral-200">
      {/* Desktop Command Panel Sidebar */}
      <aside className="hidden lg:flex w-52 shrink-0 flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile control panel overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md lg:hidden"
              onClick={() => setMobileOpen(false)} 
            />
            <motion.aside
              initial={{ x: -220 }} 
              animate={{ x: 0 }} 
              exit={{ x: -220 }}
              transition={{ type: "spring", stiffness: 350, damping: 35 }}
              className="fixed inset-y-0 left-0 z-50 w-52 bg-neutral-950 lg:hidden flex flex-col"
            >
              <div className="absolute top-4 right-4 text-neutral-400">
                <button onClick={() => setMobileOpen(false)}>
                  <X className="size-5" />
                </button>
              </div>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Command Center Canvas */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Control Header Ticker */}
        <header className="h-12 border-b border-neutral-800 bg-neutral-950/80 px-4 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden text-neutral-400">
              <Menu className="size-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="size-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] font-mono tracking-widest text-red-500 font-bold uppercase">LIVE FEED ACTIVE</span>
            </div>
          </div>

          {/* Clock widget & System metrics */}
          <div className="flex items-center gap-4 text-[10px] font-mono text-neutral-400">
            <span className="hidden sm:inline">SYS TIME: <strong className="text-white">{sysTime || "12:00:00"}</strong></span>
            <span className="hidden md:inline">REGION: <strong className="text-white">NYC METRO</strong></span>
            <Badge variant="default" className="bg-red-950 text-red-400 border-red-900/50 text-[9px]">
              LEVEL A
            </Badge>
          </div>
        </header>

        {/* Content canvas */}
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="size-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

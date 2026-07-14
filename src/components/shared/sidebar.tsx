'use client'

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  Compass,
  Map,
  BarChart2,
  FolderOpen,
  Settings,
  LogOut,
  User,
  PanelLeftClose,
  PanelLeftOpen
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

interface SidebarProps {
  currentTab: string
  setTab: (tab: string) => void
  userProfile?: {
    full_name: string
    avatar_url?: string
    role?: string
  }
}

/**
 * Animated Sidebar navigation dashboard control panel.
 */
export function Sidebar({ currentTab, setTab, userProfile }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  const items = [
    { id: "map", name: "Spatial Map", icon: Map },
    { id: "analytics", name: "Analytics Dashboard", icon: BarChart2 },
    { id: "projects", name: "Urban Projects", icon: FolderOpen },
    { id: "settings", name: "Settings", icon: Settings },
  ]

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh()
    router.push("/")
  }

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 64 : 260 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={cn(
        "relative flex h-screen flex-col border-r border-border/40 bg-sidebar text-sidebar-foreground shadow-sm transition-colors duration-300 select-none overflow-hidden",
        "dark:bg-sidebar/55 dark:backdrop-blur-md"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-border/40 shrink-0">
        {!isCollapsed && (
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-sidebar-foreground">
            <div className="flex size-7 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-md">
              <Compass className="size-4 animate-spin-slow" />
            </div>
            <span className="bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-sm font-semibold">
              UrbanMind AI
            </span>
          </Link>
        )}
        {isCollapsed && (
          <div className="mx-auto flex size-7 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-md">
            <Compass className="size-4" />
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="size-7 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground shrink-0 cursor-pointer"
        >
          {isCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </Button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto overflow-x-hidden">
        {items.map((item) => {
          const isActive = currentTab === item.id
          const Icon = item.icon

          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-lg py-2 px-3 text-xs font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none cursor-pointer",
                isActive ? "text-sidebar-accent-foreground bg-sidebar-accent/80" : "text-muted-foreground",
                isCollapsed && "justify-center px-0"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeSidebarIndicator"
                  className="absolute left-1 top-2 bottom-2 w-1 rounded bg-sidebar-primary"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Icon className={cn("size-4 shrink-0 transition-transform group-hover:scale-105", isActive && "text-sidebar-primary")} />
              {!isCollapsed && <span>{item.name}</span>}
            </button>
          )
        })}
      </nav>

      {/* User Session profile panel */}
      <div className="border-t border-border/40 p-3 shrink-0">
        <div className="flex flex-col gap-2">
          {/* User profile item */}
          <div className={cn("flex items-center gap-3 rounded-lg p-2 bg-sidebar-accent/30 dark:bg-sidebar-accent/10 border border-border/20", isCollapsed && "justify-center p-1 border-0 bg-transparent")}>
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary border border-primary/20 overflow-hidden">
              {userProfile?.avatar_url ? (
                <img src={userProfile.avatar_url} alt="Profile" className="size-full object-cover" />
              ) : (
                <User className="size-3.5" />
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {userProfile?.full_name || "Analyst User"}
                </p>
                <p className="truncate text-[10px] text-muted-foreground capitalize">
                  {userProfile?.role || "analyst"}
                </p>
              </div>
            )}
          </div>

          {/* Sign Out Button */}
          <button
            onClick={handleSignOut}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg py-2 px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer focus-visible:outline-none",
              isCollapsed && "justify-center px-0"
            )}
          >
            <LogOut className="size-4 shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </motion.aside>
  )
}

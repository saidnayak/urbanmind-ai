'use client'

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, EyeOff, Loader2, AlertCircle, Shield, Users, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/lib/types/database"

const ROLES: Array<{ value: UserRole; label: string; icon: React.ElementType; description: string; color: string }> = [
  { value: 'citizen',   label: 'Citizen',   icon: Users,     description: 'Report & track incidents', color: 'text-blue-400'   },
  { value: 'authority', label: 'Authority', icon: Building2, description: 'Manage & respond',         color: 'text-violet-400' },
  { value: 'admin',     label: 'Admin',     icon: Shield,    description: 'Full platform access',     color: 'text-amber-400'  },
]

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [selectedRole, setSelectedRole] = React.useState<UserRole>('citizen')

  const isDemoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('mock-project')

  const redirectTo = searchParams.get("redirectTo")

  const getRoleHome = (role: UserRole) => {
    if (redirectTo) return redirectTo
    switch (role) { case 'admin': return '/admin'; case 'authority': return '/authority'; default: return '/citizen' }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (isDemoMode) {
        await new Promise(r => setTimeout(r, 900))
        router.push(getRoleHome(selectedRole))
        return
      }
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) { setError(authError.message); return }

      // Fetch actual role from profile
      if (data.user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
        const role = (profile?.role as UserRole) ?? 'citizen'
        router.refresh()
        router.push(getRoleHome(role))
      }
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full space-y-6"
    >
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to your UrbanMind AI account</p>
      </div>

      {/* Role selector */}
      <div className="grid grid-cols-3 gap-2">
        {ROLES.map((role) => {
          const Icon = role.icon
          const active = selectedRole === role.value
          return (
            <button
              key={role.value}
              type="button"
              onClick={() => setSelectedRole(role.value)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all duration-200",
                active
                  ? "border-primary/60 bg-primary/8 shadow-sm shadow-primary/10"
                  : "border-border/40 bg-card/40 hover:border-border hover:bg-card/70"
              )}
            >
              <Icon className={cn("size-4", active ? role.color : "text-muted-foreground")} />
              <span className={cn("text-[11px] font-bold tracking-wide", active ? "text-foreground" : "text-muted-foreground")}>
                {role.label}
              </span>
            </button>
          )
        })}
      </div>

      {isDemoMode && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl bg-blue-500/8 border border-blue-500/20 p-3 text-[11px] text-blue-400 leading-relaxed"
        >
          <strong>Developer Sandbox</strong> — Supabase not connected. Enter any email/password to proceed as <strong>{selectedRole}</strong>.
        </motion.div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive"
            >
              <AlertCircle className="size-3.5 shrink-0" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Email Address
          </label>
          <Input
            type="email"
            placeholder="name@organization.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            disabled={loading}
            className="h-10"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Password
            </label>
            <Link href="/forgot-password" className="text-[11px] text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              disabled={loading}
              className="h-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" className="w-full h-10 font-semibold" disabled={loading}>
          {loading ? (
            <><Loader2 className="mr-2 size-4 animate-spin" />Signing in...</>
          ) : (
            `Sign In as ${ROLES.find(r => r.value === selectedRole)?.label}`
          )}
        </Button>
      </form>

      <p className="text-center text-xs text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-primary hover:underline font-medium">
          Create account
        </Link>
      </p>
    </motion.div>
  )
}

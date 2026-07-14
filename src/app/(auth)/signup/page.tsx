'use client'

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, Users, Building2, Shield, ChevronRight, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/lib/types/database"

const ROLES: Array<{ value: UserRole; label: string; icon: React.ElementType; description: string; color: string; bg: string }> = [
  { value: 'citizen',   label: 'Citizen',   icon: Users,     description: 'Report incidents in your neighborhood', color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/30'   },
  { value: 'authority', label: 'Authority', icon: Building2, description: 'Manage & respond to city incidents',    color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/30' },
  { value: 'admin',     label: 'Admin',     icon: Shield,    description: 'Full platform access & management',    color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/30'  },
]

const DEPARTMENTS = [
  'Flood Control Authority', 'Fire & Emergency Services', 'Sanitation Department',
  'Roads & Infrastructure', 'Water Works Department', 'Street Lighting Division',
  'General Municipal Services', 'Urban Planning Office',
]

type Step = 1 | 2 | 3

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = React.useState<Step>(1)
  const [role, setRole] = React.useState<UserRole>('citizen')
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [department, setDepartment] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)

  const isDemoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('mock-project')

  const getRoleHome = (r: UserRole) => {
    switch (r) { case 'admin': return '/admin'; case 'authority': return '/authority'; default: return '/citizen' }
  }

  const handleNext = () => {
    setError(null)
    if (step === 1 && !role) { setError("Please select a role"); return }
    if (step === 2) {
      if (!fullName.trim()) { setError("Full name is required"); return }
      if (!email.trim()) { setError("Email is required"); return }
      if (role !== 'citizen' && !department) { setError("Department is required for your role"); return }
    }
    setStep(s => (s + 1) as Step)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (password.length < 8) { setError("Password must be at least 8 characters"); return }
    if (password !== confirmPassword) { setError("Passwords do not match"); return }
    setLoading(true)
    try {
      if (isDemoMode) {
        await new Promise(r => setTimeout(r, 1000))
        router.push(getRoleHome(role))
        return
      }
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, role, department: department || null },
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      })
      if (signUpError) { setError(signUpError.message); return }
      setSuccess(true)
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-4 py-4">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircle2 className="size-8 text-emerald-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Check your email</h2>
          <p className="text-sm text-muted-foreground mt-1">We sent a verification link to <strong className="text-foreground">{email}</strong></p>
        </div>
        <Link href="/login" className="block">
          <Button variant="outline" className="w-full">Back to Login</Button>
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full space-y-6"
    >
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Create account</h1>
        <p className="text-sm text-muted-foreground">Join UrbanMind AI — Step {step} of 3</p>
      </div>

      {/* Progress bar */}
      <div className="flex gap-1.5">
        {([1, 2, 3] as Step[]).map(s => (
          <div key={s} className={cn("h-1 flex-1 rounded-full transition-all duration-300",
            s <= step ? "bg-primary" : "bg-border/40")} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div key="error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
            <AlertCircle className="size-3.5 shrink-0" />{error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step 1: Role Selection */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Select your role</p>
            <div className="space-y-2">
              {ROLES.map(r => {
                const Icon = r.icon
                return (
                  <button key={r.value} type="button" onClick={() => setRole(r.value)}
                    className={cn("w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all",
                      role === r.value ? `${r.bg} border-current` : "border-border/40 bg-card/40 hover:bg-card/70")}>
                    <div className={cn("size-9 rounded-lg flex items-center justify-center", role === r.value ? r.bg : "bg-muted/30")}>
                      <Icon className={cn("size-4", role === r.value ? r.color : "text-muted-foreground")} />
                    </div>
                    <div className="flex-1">
                      <p className={cn("text-sm font-semibold", role === r.value ? "text-foreground" : "text-muted-foreground")}>{r.label}</p>
                      <p className="text-[11px] text-muted-foreground">{r.description}</p>
                    </div>
                    {role === r.value && <div className="size-2 rounded-full bg-primary" />}
                  </button>
                )
              })}
            </div>
            <Button className="w-full h-10" onClick={handleNext}>
              Continue <ChevronRight className="ml-1 size-4" />
            </Button>
          </motion.div>
        )}

        {/* Step 2: Personal Info */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            {isDemoMode && (
              <div className="rounded-xl bg-blue-500/8 border border-blue-500/20 p-3 text-[11px] text-blue-400">
                <strong>Developer Sandbox</strong> — Enter any info to continue.
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
              <Input placeholder="Jane Doe" value={fullName} onChange={e => setFullName(e.target.value)} className="h-10" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
              <Input type="email" placeholder="name@organization.com" value={email} onChange={e => setEmail(e.target.value)} className="h-10" />
            </div>
            {role !== 'citizen' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Department</label>
                <select value={department} onChange={e => setDepartment(e.target.value)}
                  className="w-full h-10 rounded-xl border border-border/40 bg-card/40 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="">Select department...</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 h-10" onClick={() => setStep(1)}>
                <ChevronLeft className="mr-1 size-4" /> Back
              </Button>
              <Button className="flex-1 h-10" onClick={handleNext}>
                Continue <ChevronRight className="ml-1 size-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Password */}
        {step === 3 && (
          <motion.form key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Password</label>
              <div className="relative">
                <Input type={showPassword ? "text" : "password"} placeholder="Min 8 characters" value={password} onChange={e => setPassword(e.target.value)} required className="h-10 pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Confirm Password</label>
              <Input type="password" placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="h-10" />
            </div>
            {/* Password strength */}
            {password && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className={cn("h-1 flex-1 rounded-full transition-colors",
                      password.length >= i * 3 ? i <= 1 ? "bg-red-500" : i <= 2 ? "bg-amber-500" : i <= 3 ? "bg-blue-500" : "bg-emerald-500" : "bg-border/40")} />
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {password.length < 3 ? "Too short" : password.length < 6 ? "Weak" : password.length < 9 ? "Fair" : "Strong"}
                </p>
              </div>
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1 h-10" onClick={() => setStep(2)}>
                <ChevronLeft className="mr-1 size-4" /> Back
              </Button>
              <Button type="submit" className="flex-1 h-10" disabled={loading}>
                {loading ? <><Loader2 className="mr-2 size-4 animate-spin" />Creating...</> : "Create Account"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <p className="text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline font-medium">Sign in</Link>
      </p>
    </motion.div>
  )
}

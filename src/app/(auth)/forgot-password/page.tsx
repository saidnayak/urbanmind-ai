'use client'

import * as React from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Mail, Loader2, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const [email, setEmail] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [sent, setSent] = React.useState(false)

  const isDemoMode = !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('mock-project')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setError(null)
    setLoading(true)
    try {
      if (isDemoMode) {
        await new Promise(r => setTimeout(r, 800))
        setSent(true)
        return
      }
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (resetError) setError(resetError.message)
      else setSent(true)
    } catch {
      setError("An unexpected error occurred.")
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
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="sent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-4 py-4">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle2 className="size-8 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Reset link sent</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Check <strong className="text-foreground">{email}</strong> for a password reset link.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Didn&apos;t receive it?{" "}
              <button onClick={() => setSent(false)} className="text-primary hover:underline font-medium">
                Resend
              </button>
            </p>
            <Link href="/login">
              <Button variant="outline" className="w-full h-10">
                <ArrowLeft className="mr-2 size-4" /> Back to Login
              </Button>
            </Link>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">Reset password</h1>
              <p className="text-sm text-muted-foreground">Enter your email and we&apos;ll send you a reset link.</p>
            </div>

            <div className="mx-auto flex size-14 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
              <Mail className="size-6 text-primary" />
            </div>

            {isDemoMode && (
              <div className="rounded-xl bg-blue-500/8 border border-blue-500/20 p-3 text-[11px] text-blue-400">
                <strong>Demo Mode</strong> — Enter any email to simulate the reset flow.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
                    <AlertCircle className="size-3.5 shrink-0" />{error}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
                <Input type="email" placeholder="name@organization.com" value={email} onChange={e => setEmail(e.target.value)} required className="h-10" disabled={loading} />
              </div>

              <Button type="submit" className="w-full h-10" disabled={loading || !email}>
                {loading ? <><Loader2 className="mr-2 size-4 animate-spin" />Sending...</> : "Send Reset Link"}
              </Button>
            </form>

            <Link href="/login" className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="size-3" /> Back to Login
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

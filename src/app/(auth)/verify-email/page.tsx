'use client'

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { MailCheck, Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

export default function VerifyEmailPage() {
  const router = useRouter()
  const supabase = createClient()
  const [resending, setResending] = React.useState(false)
  const [resent, setResent] = React.useState(false)
  const [email, setEmail] = React.useState<string | null>(null)

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email_confirmed_at) router.replace('/citizen')
      if (user?.email) setEmail(user.email)
    })
    // Poll for verification every 3s
    const interval = setInterval(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.email_confirmed_at) {
        clearInterval(interval)
        router.replace('/citizen')
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleResend = async () => {
    if (!email) return
    setResending(true)
    try {
      await supabase.auth.resend({ type: 'signup', email })
      setResent(true)
    } finally {
      setResending(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full text-center space-y-6 py-4"
    >
      <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/20">
        <MailCheck className="size-9 text-blue-400" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Verify your email</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          We sent a verification link to{" "}
          {email && <strong className="text-foreground">{email}</strong>}.{" "}
          Click the link to activate your account.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <div className="size-1.5 rounded-full bg-blue-400 animate-pulse" />
        Waiting for verification...
      </div>

      <div className="space-y-3 pt-2">
        <Button variant="outline" className="w-full h-10" onClick={handleResend} disabled={resending || resent}>
          {resending ? (
            <><Loader2 className="mr-2 size-4 animate-spin" />Resending...</>
          ) : resent ? (
            "Email resent ✓"
          ) : (
            <><RefreshCw className="mr-2 size-4" />Resend verification email</>
          )}
        </Button>

        <Link href="/login" className="block">
          <Button variant="ghost" className="w-full h-10 text-muted-foreground text-xs">
            Back to Login
          </Button>
        </Link>
      </div>

      <p className="text-xs text-muted-foreground">
        Check your spam folder if you don&apos;t see it within a few minutes.
      </p>
    </motion.div>
  )
}

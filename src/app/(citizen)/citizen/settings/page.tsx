'use client'

import * as React from "react"
import { useAuth } from "@/lib/auth/auth-context"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { toast } from "@/components/ui/toaster"
import { Bell, Shield, Moon, Sun, Monitor, Languages, Eye, HelpCircle } from "lucide-react"

export default function CitizenSettingsPage() {
  const { profile, refresh } = useAuth()
  const supabase = createClient()
  const { theme, setTheme } = useTheme()

  const [emailNotif, setEmailNotif] = React.useState(true)
  const [pushNotif, setPushNotif] = React.useState(true)
  const [alertNotif, setAlertNotif] = React.useState(true)
  const [lang, setLang] = React.useState("en")
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (profile) {
      const prefs = profile.notification_preferences || {}
      setEmailNotif(prefs.email !== false)
      setPushNotif(prefs.push !== false)
      setAlertNotif(prefs.nearby_alerts !== false)
      setLang(profile.language || "en")
    }
  }, [profile])

  const handleSave = async () => {
    if (!profile) return
    setSaving(false)
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          language: lang,
          notification_preferences: {
            email: emailNotif,
            push: pushNotif,
            nearby_alerts: alertNotif
          },
          updated_at: new Date().toISOString()
        })
        .eq("id", profile.id)

      if (error) throw error
      await refresh()
      toast.success("Preferences Saved", "Settings updated successfully.")
    } catch (err: any) {
      console.error(err)
      toast.error("Failed to save settings", err.message)
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Platform Configuration</h1>
        <p className="text-xs text-muted-foreground mt-1">Adjust notification filters, languages, and theme modes.</p>
      </div>

      {/* Theme Selection */}
      <Card className="border-border/40 bg-card/30 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Moon className="size-4 text-primary" />
            Aesthetic Theme
          </CardTitle>
          <CardDescription className="text-[11px]">Select your preferred interface display layout.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-2">
          {[
            { id: "dark", label: "Dark Mode", icon: Moon },
            { id: "light", label: "Light Mode", icon: Sun },
            { id: "system", label: "System Default", icon: Monitor }
          ].map(t => {
            const Icon = t.icon
            const active = theme === t.id
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTheme(t.id)
                  toast.info("Theme Adjusted", `Switching to ${t.label}`)
                }}
                className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer text-xs font-semibold transition-all ${
                  active 
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border/40 bg-card/20 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card className="border-border/40 bg-card/30 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Bell className="size-4 text-amber-500" />
            Communication & Alerts
          </CardTitle>
          <CardDescription className="text-[11px]">Toggle critical warnings and ticketing communication lines.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-border/20">
            <div>
              <p className="font-bold text-foreground">Email Notifications</p>
              <p className="text-[10px] text-muted-foreground">Receive weekly SLA reports and resolution confirmations.</p>
            </div>
            <input 
              type="checkbox" 
              checked={emailNotif}
              onChange={e => setEmailNotif(e.target.checked)}
              className="size-4 accent-primary rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-border/20">
            <div>
              <p className="font-bold text-foreground">Push Notifications</p>
              <p className="text-[10px] text-muted-foreground">Receive direct browser notification when an agent modifies status.</p>
            </div>
            <input 
              type="checkbox" 
              checked={pushNotif}
              onChange={e => setPushNotif(e.target.checked)}
              className="size-4 accent-primary rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-foreground">Nearby Safety Broadcasts</p>
              <p className="text-[10px] text-muted-foreground">Alert me for critical proximity hazards (flood warnings, etc.).</p>
            </div>
            <input 
              type="checkbox" 
              checked={alertNotif}
              onChange={e => setAlertNotif(e.target.checked)}
              className="size-4 accent-primary rounded cursor-pointer"
            />
          </div>
        </CardContent>
      </Card>

      {/* Language */}
      <Card className="border-border/40 bg-card/30 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Languages className="size-4 text-emerald-500" />
            Interface Language
          </CardTitle>
          <CardDescription className="text-[11px]">Select your default municipal layout translation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <select 
            value={lang} 
            onChange={e => setLang(e.target.value)}
            className="w-full h-10 rounded-xl border border-border/40 bg-card/40 px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="en">English (US)</option>
            <option value="es">Español (ES)</option>
            <option value="fr">Français (FR)</option>
            <option value="zh">中文 (ZH)</option>
          </select>

          <Button 
            onClick={handleSave} 
            className="h-10 text-white font-semibold cursor-pointer"
            disabled={saving}
          >
            Save Configuration
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

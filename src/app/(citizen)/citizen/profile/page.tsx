'use client'

import * as React from "react"
import { useAuth } from "@/lib/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { toast } from "@/components/ui/toaster"
import { User, Phone, MapPin, Mail, Loader2 } from "lucide-react"

export default function CitizenProfilePage() {
  const { profile, refresh } = useAuth()
  const supabase = createClient()

  const [fullName, setFullName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [bio, setBio] = React.useState("")
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "")
      setPhone(profile.phone || "")
      setBio(profile.bio || "")
    }
  }, [profile])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          phone,
          bio,
          updated_at: new Date().toISOString()
        })
        .eq("id", profile.id)

      if (error) throw error
      await refresh()
      toast.success("Profile Updated", "Your information was saved successfully.")
    } catch (err: any) {
      console.error(err)
      toast.error("Failed to update profile", err.message || "An error occurred.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Profile Settings</h1>
        <p className="text-xs text-muted-foreground mt-1">Manage public profile attributes and details.</p>
      </div>

      <Card className="border-border/40 bg-card/30 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <User className="size-4 text-primary" />
            Personal Details
          </CardTitle>
          <CardDescription className="text-[11px]">These fields are visible to response agency officers handling your tickets.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
                  <Input 
                    type="email" 
                    value={profile?.email || ""} 
                    disabled 
                    className="pl-9 h-10 bg-muted/20 text-muted-foreground"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
                  <Input 
                    placeholder="Jane Doe" 
                    value={fullName} 
                    onChange={e => setFullName(e.target.value)} 
                    className="pl-9 h-10"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
                  <Input 
                    placeholder="+1 (555) 019-2834" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    className="pl-9 h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Resident Portal Zone</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
                  <Input 
                    value="New York Metropolitan Region" 
                    disabled 
                    className="pl-9 h-10 bg-muted/20 text-muted-foreground"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Short Bio</label>
              <textarea 
                placeholder="Write a brief profile description..." 
                value={bio}
                onChange={e => setBio(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-border/40 bg-card/40 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <Button type="submit" className="h-10 cursor-pointer text-white font-semibold" disabled={saving}>
              {saving ? <><Loader2 className="mr-2 size-4 animate-spin" />Saving...</> : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

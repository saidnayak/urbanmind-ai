'use client'

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Bell, CheckCircle2, AlertTriangle, AlertCircle, 
  Trash2, MailOpen, Activity, Sparkles, MessageSquare
} from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/toaster"

export default function NotificationsPage() {
  const { profile } = useAuth()
  const supabase = createClient()
  const [notifications, setNotifications] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadNotifications() {
      if (!profile) return
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", profile.id)
          .order("created_at", { ascending: false })

        if (data && data.length > 0) {
          setNotifications(data)
        } else {
          // Sandbox mock notifications
          setNotifications([
            {
              id: "n1",
              title: "Incident Resolved",
              body: "Your report #102 pothole patch request has been completed by Roads & Infrastructure.",
              type: "status_update",
              read: false,
              created_at: new Date(Date.now() - 3600000 * 2).toISOString()
            },
            {
              id: "n2",
              title: "AI Severity Audit Complete",
              body: "Gemini Vision analyzed your uploaded Broadway water leak report. Severity prioritized to High due to near hospital zone.",
              type: "system",
              read: true,
              created_at: new Date(Date.now() - 3600000 * 6).toISOString()
            },
            {
              id: "n3",
              title: "Critical Flash Flood Warning",
              body: "Nearby alert: High water levels detected near FDR Drive. Pedestrian caution advised.",
              type: "nearby_alert",
              read: false,
              created_at: new Date(Date.now() - 3600000 * 12).toISOString()
            }
          ])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadNotifications()
  }, [profile])

  const handleMarkAllRead = async () => {
    if (!profile) return
    try {
      await supabase
        .from("notifications")
        .update({ read: true })
        .eq("user_id", profile.id)
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      toast.success("Success", "All notifications marked as read.")
    } catch (err) {
      console.error(err)
    }
  }

  const handleMarkRead = async (id: string) => {
    try {
      await supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", id)

      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteNotification = async (id: string) => {
    try {
      await supabase
        .from("notifications")
        .delete()
        .eq("id", id)

      setNotifications(prev => prev.filter(n => n.id !== id))
      toast.success("Notification deleted")
    } catch (err) {
      console.error(err)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "status_update": return <CheckCircle2 className="size-4 text-emerald-400" />
      case "nearby_alert": return <AlertTriangle className="size-4 text-red-400" />
      case "system": return <Sparkles className="size-4 text-indigo-400" />
      default: return <Bell className="size-4 text-blue-400" />
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Notification Center</h1>
          <p className="text-xs text-muted-foreground mt-1">Stay updated on report status updates and public alerts.</p>
        </div>
        
        {notifications.some(n => !n.read) && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleMarkAllRead}
            className="text-xs gap-1.5 cursor-pointer"
          >
            <MailOpen className="size-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      {/* Main logs */}
      <Card className="border-border/40 bg-card/30 backdrop-blur-md">
        <CardContent className="p-4 space-y-3">
          {loading ? (
            <div className="py-12 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
              <Activity className="size-4 animate-spin text-primary" /> Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
              <Bell className="size-8 mx-auto opacity-30 text-muted-foreground" />
              <p>Your inbox is clear.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {notifications.map(n => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`p-3.5 rounded-xl border transition-all flex gap-3 items-start justify-between ${
                      n.read 
                        ? "border-border/20 bg-card/10 opacity-70"
                        : "border-primary/20 bg-primary/5"
                    }`}
                  >
                    <div className="flex gap-3 items-start">
                      <div className="p-2 rounded-lg bg-background/50 shrink-0 mt-0.5">
                        {getNotificationIcon(n.type)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-foreground leading-none">{n.title}</span>
                          {!n.read && <div className="size-1.5 rounded-full bg-primary" />}
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{n.body}</p>
                        <span className="text-[9px] text-muted-foreground/60 block">{new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • {new Date(n.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex gap-1 shrink-0">
                      {!n.read && (
                        <button 
                          onClick={() => handleMarkRead(n.id)}
                          className="p-1 hover:bg-muted/20 text-muted-foreground hover:text-foreground rounded-lg transition-all"
                          title="Mark as read"
                        >
                          <MailOpen className="size-3.5" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDeleteNotification(n.id)}
                        className="p-1 hover:bg-muted/20 text-muted-foreground hover:text-red-400 rounded-lg transition-all"
                        title="Delete notification"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

'use client'

import * as React from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { 
  FileText, CheckCircle, Clock, AlertTriangle, 
  ArrowRight, Shield, Plus, MapPin, Activity,
  AlertCircle
} from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { Badge } from "@/components/ui/badge"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
} as any

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
} as any

export default function CitizenDashboard() {
  const { profile } = useAuth()
  const supabase = createClient()
  const [stats, setStats] = React.useState({
    submitted: 0,
    resolved: 0,
    pending: 0,
    alerts: 0
  })
  const [recentIncidents, setRecentIncidents] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadData() {
      if (!profile) return
      
      try {
        // Query incidents submitted by current user
        const { data: myIncidents, error: incError } = await supabase
          .from("incidents")
          .select("*")
          .eq("reporter_id", profile.id)
          .order("created_at", { ascending: false })

        // Query nearby high severity incidents (alerts)
        const { data: activeAlerts } = await supabase
          .from("incidents")
          .select("*")
          .in("severity", ["critical", "high"])
          .in("status", ["pending", "assigned", "in_progress"])
          .limit(5)

        if (myIncidents && myIncidents.length > 0) {
          const submitted = myIncidents.length
          const resolved = myIncidents.filter((i: any) => i.status === "resolved").length
          const pending = myIncidents.filter((i: any) => i.status === "pending" || i.status === "assigned" || i.status === "in_progress").length
          
          setStats({
            submitted,
            resolved,
            pending,
            alerts: activeAlerts?.length || 0
          })

          setRecentIncidents(myIncidents.slice(0, 3))
        } else {
          // Mock data fallback for developer sandbox
          setStats({
            submitted: 8,
            resolved: 5,
            pending: 3,
            alerts: 2
          })
          setRecentIncidents([
            {
              id: "1",
              title: "Water Leak on Broadway St.",
              category: "water_leakage",
              status: "in_progress",
              severity: "medium",
              created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
              address: "742 Broadway, New York, NY"
            },
            {
              id: "2",
              title: "Pothole damaging cars near parkway",
              category: "road_damage",
              status: "resolved",
              severity: "high",
              created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
              address: "102 Central Park West, New York, NY"
            },
            {
              id: "3",
              title: "Overflowing garbage bin",
              category: "garbage",
              status: "pending",
              severity: "low",
              created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
              address: "55 W 42nd St, New York, NY"
            }
          ])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [profile])

  const statCards = [
    { title: "Reports Submitted", value: stats.submitted, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Resolved Reports", value: stats.resolved, icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Pending Actions", value: stats.pending, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
    { title: "Nearby Alerts", value: stats.alerts, icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10" }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "resolved": return <Badge variant="success">Resolved</Badge>
      case "in_progress": return <Badge variant="default">In Progress</Badge>
      case "assigned": return <Badge variant="secondary">Assigned</Badge>
      case "rejected": return <Badge variant="destructive">Rejected</Badge>
      default: return <Badge variant="warning">Pending</Badge>
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "text-red-500"
      case "high": return "text-amber-500"
      case "medium": return "text-blue-500"
      default: return "text-neutral-400"
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Citizen Portal</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Hello, {profile?.full_name || "Citizen"}. View neighborhood reports and trigger civic actions.
          </p>
        </div>
        <Link href="/citizen/report">
          <Button className="cursor-pointer gap-2 bg-primary hover:bg-primary/90 text-white font-semibold">
            <Plus className="size-4" />
            Report Civic Issue
          </Button>
        </Link>
      </div>

      {/* Grid of stats */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {statCards.map((card, idx) => {
          const Icon = card.icon
          return (
            <motion.div key={idx} variants={itemVariants}>
              <Card className="border-border/40 hoverGlow">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {card.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${card.bg} ${card.color}`}>
                    <Icon className="size-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono">{loading ? "..." : card.value}</div>
                  <p className="text-[10px] text-muted-foreground mt-1">Updated in real-time</p>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Main split sections */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Side: Recent Submissions */}
        <Card className="md:col-span-2 border-border/40 bg-card/30 backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold">My Recent Reports</CardTitle>
              <CardDescription className="text-[11px]">Track progress of issues you filed.</CardDescription>
            </div>
            <Link href="/citizen/reports" className="text-xs text-primary hover:underline flex items-center gap-1">
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="py-6 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                <Activity className="size-4 animate-spin text-primary" /> Loading reports...
              </div>
            ) : recentIncidents.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground space-y-3 border border-dashed border-border/40 rounded-xl">
                <FileText className="size-8 mx-auto opacity-30" />
                <p>You have not submitted any reports yet.</p>
                <Link href="/citizen/report">
                  <Button variant="outline" size="sm">File your first report</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border/20">
                {recentIncidents.map((inc) => (
                  <div key={inc.id} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-foreground truncate max-w-[240px] sm:max-w-md block">
                          {inc.title}
                        </span>
                        <span className={`text-[10px] font-semibold uppercase ${getSeverityColor(inc.severity)}`}>
                          • {inc.severity}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground truncate">
                        <MapPin className="size-3 shrink-0" />
                        <span>{inc.address || "Unknown coordinates"}</span>
                        <span>•</span>
                        <span>{new Date(inc.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      {getStatusBadge(inc.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Side: Alert Notification widget */}
        <Card className="border-border/40 bg-card/30 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-1.5">
              <Shield className="size-4 text-primary" />
              Safety Alerts
            </CardTitle>
            <CardDescription className="text-[11px]">Active hazards reported in the region.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-xs flex gap-2.5 items-start">
              <AlertCircle className="size-4 text-red-500 mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <span className="font-bold text-red-400">Extreme Flood Warning</span>
                <p className="text-[10px] text-muted-foreground leading-normal">
                  FDR Drive blocked at 96th St. Local drainage bypass routes in action. EcoAgent deploying assets.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs flex gap-2.5 items-start">
              <AlertTriangle className="size-4 text-amber-500 mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <span className="font-bold text-amber-400">Road Damage Alert</span>
                <p className="text-[10px] text-muted-foreground leading-normal">
                  Major sinkhole reported near Central Park West. Traffic delays. Priority routing recommended.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

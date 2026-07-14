'use client'

import * as React from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileText, Search, Filter, ShieldAlert, Sparkles,
  MapPin, Clock, CheckCircle2, ChevronRight, X, Layers
} from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { Badge } from "@/components/ui/badge"

export default function MyReportsPage() {
  const { profile } = useAuth()
  const supabase = createClient()
  const [incidents, setIncidents] = React.useState<any[]>([])
  const [selectedIncident, setSelectedIncident] = React.useState<any | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [filterStatus, setFilterStatus] = React.useState<string>("all")
  const [searchQuery, setSearchQuery] = React.useState("")

  React.useEffect(() => {
    async function fetchReports() {
      if (!profile) return
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from("incidents")
          .select("*")
          .eq("reporter_id", profile.id)
          .order("created_at", { ascending: false })

        if (data && data.length > 0) {
          setIncidents(data)
        } else {
          // Sandbox default mock data if database is unlinked
          setIncidents([
            {
              id: "1",
              title: "Water Leak on Broadway St.",
              category: "water_leakage",
              status: "in_progress",
              severity: "medium",
              created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
              address: "742 Broadway, New York, NY",
              description: "Water streaming from municipal hydrant joint creating pool at sidewalk ramp.",
              ai_analysis: {
                category: "water_leakage",
                confidence: 0.94,
                severity: "medium",
                explanation: "High flow water leak. Low risk of immediately flooding residential basement structures, but high risk of sidewalk damage and icing.",
                suggestedAction: "Dispatch plumbing engineers to close primary service valve."
              }
            },
            {
              id: "2",
              title: "Deep pothole damaging alignment",
              category: "road_damage",
              status: "resolved",
              severity: "high",
              created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
              address: "102 Central Park West, New York, NY",
              description: "Extremely deep pothole in primary lane. Hard impact caused minor rim buckle on two vehicles.",
              ai_analysis: {
                category: "road_damage",
                confidence: 0.91,
                severity: "high",
                explanation: "Deep asphalt cavity on primary transit route. Structural failure poses immediate risk to commuter safety.",
                suggestedAction: "Deploy temporary barricades and route emergency cold patch."
              }
            },
            {
              id: "3",
              title: "Overflowing garbage bags",
              category: "garbage",
              status: "pending",
              severity: "low",
              created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
              address: "55 W 42nd St, New York, NY",
              description: "Sanitation waste bags dumped adjacent to park exit, generating bad odor and blocking the path.",
              ai_analysis: {
                category: "garbage",
                confidence: 0.96,
                severity: "low",
                explanation: "Sanitation accumulation. Environmental risk is minimal but represents visual/odorous public nuisance.",
                suggestedAction: "Incorporate site coordinate into standard municipal loader route."
              }
            }
          ])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [profile])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "resolved": return <Badge variant="success">Resolved</Badge>
      case "in_progress": return <Badge variant="default">In Progress</Badge>
      case "assigned": return <Badge variant="secondary">Assigned</Badge>
      case "rejected": return <Badge variant="destructive">Rejected</Badge>
      default: return <Badge variant="warning">Pending</Badge>
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical": return <Badge variant="destructive">Critical</Badge>
      case "high": return <Badge variant="warning">High</Badge>
      case "medium": return <Badge variant="default">Medium</Badge>
      default: return <Badge variant="outline">Low</Badge>
    }
  }

  const filteredIncidents = incidents.filter(inc => {
    const matchesStatus = filterStatus === "all" || inc.status === filterStatus
    const matchesSearch = inc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (inc.address && inc.address.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesStatus && matchesSearch
  })

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto relative h-full flex flex-col">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight">My Incident Reports</h1>
        <p className="text-xs text-muted-foreground mt-1">Review, monitor, and check AI audits of issues you filed.</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/60" />
          <Input 
            placeholder="Search reports or areas..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9 text-xs h-9"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {["all", "pending", "in_progress", "resolved"].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
                filterStatus === status 
                  ? "bg-primary/10 border-primary/30 text-primary"
                  : "border-border/40 bg-card/35 text-muted-foreground hover:text-foreground"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Lists & Detailed Drawer Grid */}
      <div className="grid gap-6 lg:grid-cols-3 flex-1 overflow-hidden">
        {/* Left List Pane */}
        <div className="lg:col-span-2 space-y-3 overflow-y-auto pr-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-muted-foreground">Loading file logs...</div>
          ) : filteredIncidents.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground border border-dashed border-border/40 rounded-xl">
              No reports match your filters.
            </div>
          ) : (
            filteredIncidents.map(inc => (
              <Card 
                key={inc.id} 
                onClick={() => setSelectedIncident(inc)}
                className={`border-border/40 cursor-pointer hoverGlow transition-all ${
                  selectedIncident?.id === inc.id ? "ring-1 ring-primary/50 border-primary/30 bg-primary/5" : ""
                }`}
              >
                <CardContent className="p-4 flex justify-between gap-4 items-center">
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-bold text-xs text-foreground truncate">{inc.title}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                      <MapPin className="size-3 shrink-0" />
                      <span className="truncate max-w-[200px]">{inc.address}</span>
                      <span>•</span>
                      <span>{new Date(inc.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {getSeverityBadge(inc.severity)}
                    {getStatusBadge(inc.status)}
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Right Drawer Pane (Desktop details preview) */}
        <AnimatePresence>
          {selectedIncident && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="lg:block hidden"
            >
              <Card className="border-border/40 bg-card/30 backdrop-blur-md h-full flex flex-col">
                <CardHeader className="py-4 border-b border-border/20 flex flex-row justify-between items-start">
                  <div>
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Report Details</CardTitle>
                    <CardDescription className="text-[10px] font-mono mt-0.5">ID: {selectedIncident.id}</CardDescription>
                  </div>
                  <button 
                    onClick={() => setSelectedIncident(null)}
                    className="p-1 rounded-lg hover:bg-muted/10 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                </CardHeader>
                <CardContent className="p-4 space-y-5 overflow-y-auto flex-1 text-xs">
                  {/* Basic description */}
                  <div className="space-y-1">
                    <h4 className="font-bold text-foreground">{selectedIncident.title}</h4>
                    <p className="text-muted-foreground/90 leading-relaxed text-[11px]">{selectedIncident.description}</p>
                  </div>

                  {/* Locations details */}
                  <div className="space-y-1 text-[11px]">
                    <span className="font-bold text-muted-foreground uppercase tracking-wider text-[10px]">Location Info</span>
                    <p className="font-semibold">{selectedIncident.address}</p>
                  </div>

                  {/* Status indicators */}
                  <div className="flex justify-between border-t border-b border-border/20 py-3">
                    <div className="space-y-1">
                      <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Severity</span>
                      <div>{getSeverityBadge(selectedIncident.severity)}</div>
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Status</span>
                      <div>{getStatusBadge(selectedIncident.status)}</div>
                    </div>
                  </div>

                  {/* AI Copilot Audit findings */}
                  {selectedIncident.ai_analysis && (
                    <div className="p-3.5 rounded-xl border border-indigo-500/20 bg-indigo-500/5 space-y-3">
                      <div className="flex items-center gap-1.5 text-indigo-300 font-bold">
                        <Sparkles className="size-4" />
                        <span>AI Analysis Audit</span>
                      </div>
                      <div className="space-y-2 text-[11px] leading-relaxed text-indigo-200/90">
                        <p><strong className="text-white">Explanation:</strong> {selectedIncident.ai_analysis.explanation}</p>
                        <p><strong className="text-white">Suggested Action:</strong> {selectedIncident.ai_analysis.suggestedAction}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Modal Detail Overlay */}
      <AnimatePresence>
        {selectedIncident && (
          <div className="lg:hidden fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-card w-full max-h-[85vh] rounded-t-2xl border-t border-border/40 overflow-y-auto p-4 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-border/20 pb-3">
                <h3 className="font-bold text-sm">Incident Details</h3>
                <button onClick={() => setSelectedIncident(null)}>
                  <X className="size-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs leading-normal">
                <h4 className="font-bold text-sm">{selectedIncident.title}</h4>
                <p className="text-muted-foreground">{selectedIncident.description}</p>
                
                <div className="flex justify-between items-center bg-muted/20 p-2.5 rounded-xl">
                  <span>Status: {getStatusBadge(selectedIncident.status)}</span>
                  <span>Severity: {getSeverityBadge(selectedIncident.severity)}</span>
                </div>

                <div className="flex items-start gap-2 text-[11px] text-muted-foreground">
                  <MapPin className="size-4 shrink-0 mt-0.5" />
                  <span>{selectedIncident.address}</span>
                </div>

                {selectedIncident.ai_analysis && (
                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-200 space-y-1">
                    <div className="flex items-center gap-1.5 text-indigo-300 font-bold text-xs">
                      <Sparkles className="size-3.5" />
                      <span>AI Copilot Review</span>
                    </div>
                    <p className="text-[11px]">{selectedIncident.ai_analysis.explanation}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

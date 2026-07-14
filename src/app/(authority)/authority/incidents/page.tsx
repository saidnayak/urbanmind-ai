'use client'

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  ShieldAlert, Search, Filter, ArrowUpRight, CheckCircle, 
  User, RefreshCw, Layers, MapPin, CheckCircle2, ChevronRight, X
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/toaster"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function IncidentsFeed() {
  const supabase = createClient()
  const [incidents, setIncidents] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [filterStatus, setFilterStatus] = React.useState("all")
  const [filterCategory, setFilterCategory] = React.useState("all")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedInc, setSelectedInc] = React.useState<any | null>(null)
  const [updating, setUpdating] = React.useState(false)

  const fetchIncidents = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("incidents")
        .select("*")
        .order("created_at", { ascending: false })

      if (data && data.length > 0) {
        setIncidents(data)
      } else {
        // Fallback mock dataset
        setIncidents([
          {
            id: "inc-102",
            title: "FDR Drive Highway Flooding",
            category: "flood",
            status: "pending",
            severity: "critical",
            address: "FDR Dr & E 96th St, New York, NY",
            description: "High standing water accumulating on highway, obstructing traffic flows.",
            created_at: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: "inc-103",
            title: "Pavement sinkhole opening in crosswalk",
            category: "road_damage",
            status: "in_progress",
            severity: "high",
            address: "102 Central Park West, New York, NY",
            description: "Pavement crumbling down near local bus stop crosswalk.",
            created_at: new Date(Date.now() - 3600000 * 4).toISOString()
          },
          {
            id: "inc-104",
            title: "Overflowing commercial garbage bags",
            category: "garbage",
            status: "resolved",
            severity: "medium",
            address: "55 W 42nd St, New York, NY",
            description: "Piles of trash bags rotting on sidewalk corner.",
            created_at: new Date(Date.now() - 3600000 * 24).toISOString()
          }
        ])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    fetchIncidents()
  }, [])

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    setUpdating(true)
    try {
      const { error } = await supabase
        .from("incidents")
        .update({ 
          status: newStatus,
          resolved_at: newStatus === "resolved" ? new Date().toISOString() : null
        })
        .eq("id", id)

      setIncidents(prev => prev.map(inc => inc.id === id ? { 
        ...inc, 
        status: newStatus,
        resolved_at: newStatus === "resolved" ? new Date().toISOString() : null
      } : inc))

      if (selectedInc?.id === id) {
        setSelectedInc((prev: any) => ({ 
          ...prev, 
          status: newStatus,
          resolved_at: newStatus === "resolved" ? new Date().toISOString() : null
        }))
      }

      toast.success("Status Updated", `Incident is now ${newStatus}`)
    } catch (err: any) {
      console.error(err)
      toast.error("Failed to update status")
    } finally {
      setUpdating(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "resolved": return <Badge variant="success">Resolved</Badge>
      case "in_progress": return <Badge variant="default">In Progress</Badge>
      case "assigned": return <Badge variant="secondary">Assigned</Badge>
      default: return <Badge variant="warning">Pending</Badge>
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical": return <Badge variant="destructive" className="bg-red-950 text-red-400 border-red-900">Critical</Badge>
      case "high": return <Badge variant="warning" className="bg-amber-950 text-amber-400 border-amber-900">High</Badge>
      case "medium": return <Badge variant="default" className="bg-blue-950 text-blue-400 border-blue-900">Medium</Badge>
      default: return <Badge variant="outline">Low</Badge>
    }
  }

  const filteredIncidents = incidents.filter(inc => {
    const matchesStatus = filterStatus === "all" || inc.status === filterStatus
    const matchesCategory = filterCategory === "all" || inc.category === filterCategory
    const matchesSearch = inc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (inc.address && inc.address.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesStatus && matchesCategory && matchesSearch
  })

  return (
    <div className="size-full flex flex-col overflow-hidden bg-neutral-950 p-6 md:p-8 space-y-6">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-sm font-mono tracking-widest text-neutral-400 uppercase font-bold">Alert feed log system</h1>
          <p className="text-[11px] text-neutral-500 mt-0.5">Control dispatcher and verification logs.</p>
        </div>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={fetchIncidents}
          className="border-neutral-800 hover:bg-neutral-900 hover:text-white text-[10px] uppercase font-mono tracking-wider"
        >
          <RefreshCw className="size-3.5 mr-1" />
          Refresh
        </Button>
      </div>

      {/* Filter and Search Box */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between shrink-0">
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500" />
          <Input 
            placeholder="Search incident registers..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9 bg-neutral-900 border-neutral-800 text-[11px] h-9 focus-visible:ring-red-500/30"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {/* Status selector */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="h-9 rounded-lg border border-neutral-800 bg-neutral-900 px-3 text-[11px] text-neutral-300 focus:outline-none focus:ring-1 focus:ring-red-500/30"
          >
            <option value="all">STATUS: ALL</option>
            <option value="pending">PENDING</option>
            <option value="in_progress">IN PROGRESS</option>
            <option value="resolved">RESOLVED</option>
          </select>

          {/* Category selector */}
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="h-9 rounded-lg border border-neutral-800 bg-neutral-900 px-3 text-[11px] text-neutral-300 focus:outline-none focus:ring-1 focus:ring-red-500/30"
          >
            <option value="all">CATEGORY: ALL</option>
            <option value="flood">FLOODS</option>
            <option value="fire">FIRE</option>
            <option value="road_damage">ROAD DAMAGE</option>
            <option value="garbage">GARBAGE</option>
            <option value="water_leakage">WATER LEAK</option>
            <option value="streetlight">STREETLIGHT</option>
          </select>
        </div>
      </div>

      {/* Grid of Incidents List and Detail Overlay */}
      <div className="flex-1 min-h-0 grid gap-6 md:grid-cols-3 overflow-hidden">
        {/* Incidents Table list */}
        <div className="md:col-span-2 overflow-y-auto space-y-2.5 pr-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-neutral-500 font-mono">RETRIEVING DISPATCH LOGS...</div>
          ) : filteredIncidents.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500 border border-neutral-800/80 border-dashed rounded-xl font-mono">
              NO INCIDENTS FOUND MATCHING SEARCH FILTERS.
            </div>
          ) : (
            filteredIncidents.map(inc => (
              <div
                key={inc.id}
                onClick={() => setSelectedInc(inc)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex justify-between items-center gap-4 ${
                  selectedInc?.id === inc.id 
                    ? "border-red-500/40 bg-red-500/5" 
                    : "border-neutral-800 bg-neutral-900/10 hover:border-neutral-700"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <h3 className="font-bold text-xs text-white truncate">{inc.title}</h3>
                  <div className="flex items-center gap-2 text-[10px] text-neutral-500 font-mono">
                    <MapPin className="size-3 shrink-0" />
                    <span className="truncate max-w-[200px]">{inc.address}</span>
                    <span>•</span>
                    <span>{new Date(inc.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {getSeverityBadge(inc.severity)}
                  {getStatusBadge(inc.status)}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detailed details view panel */}
        <AnimatePresence>
          {selectedInc ? (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="bg-neutral-900/30 border border-neutral-800 rounded-2xl p-4 flex flex-col h-full overflow-hidden text-xs"
            >
              <div className="flex justify-between items-center border-b border-neutral-800 pb-3 shrink-0">
                <span className="font-mono text-[10px] text-neutral-500">ID: {selectedInc.id}</span>
                <button 
                  onClick={() => setSelectedInc(null)}
                  className="p-1 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-sm">{selectedInc.title}</h3>
                  <p className="text-neutral-400 leading-relaxed text-[11px]">{selectedInc.description}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-neutral-500 uppercase font-semibold">Incident Coordinates</span>
                  <p className="text-neutral-300 font-semibold">{selectedInc.address}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800/80">
                    <span className="text-neutral-500 block">SEVERITY</span>
                    <strong className="text-white uppercase">{selectedInc.severity}</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800/80">
                    <span className="text-neutral-500 block">CURRENT STATUS</span>
                    <strong className="text-white uppercase">{selectedInc.status}</strong>
                  </div>
                </div>

                {/* Operations control panel */}
                <div className="border-t border-neutral-800 pt-4 space-y-3 shrink-0">
                  <span className="text-[9px] font-mono text-neutral-400 uppercase font-semibold tracking-wider block">Operational Controls</span>
                  
                  <div className="flex flex-col gap-2">
                    {selectedInc.status !== "in_progress" && (
                      <Button
                        onClick={() => handleUpdateStatus(selectedInc.id, "in_progress")}
                        disabled={updating}
                        className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold cursor-pointer h-9 text-xs"
                      >
                        Initiate Response Dispatch
                      </Button>
                    )}

                    {selectedInc.status !== "resolved" && (
                      <Button
                        onClick={() => handleUpdateStatus(selectedInc.id, "resolved")}
                        disabled={updating}
                        className="w-full border border-neutral-800 bg-neutral-900 text-neutral-300 hover:text-white hover:bg-neutral-800 cursor-pointer h-9 text-xs"
                      >
                        Resolve / Close Ticket
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="hidden md:flex flex-col items-center justify-center border border-dashed border-neutral-800 rounded-2xl p-6 text-center text-neutral-500 text-xs font-mono">
              <ShieldAlert className="size-8 opacity-25 text-neutral-500 mb-2" />
              <span>SELECT AN INCIDENT REGISTER TO MANAGE AND MONITOR RESPONSES.</span>
            </div>
          )}
        </AnimatePresence>
      </div>

    </div>
  )
}

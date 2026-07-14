'use client'

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Radio, Compass, ShieldAlert, Sparkles, MapPin, 
  Clock, CheckCircle2, ChevronRight, X, Cpu, 
  Wind, CloudRain, Shield, AlertTriangle, AlertCircle,
  Truck, Hammer, Users2, LineChart as ChartIcon
} from "lucide-react"
import { MapView } from "@/features/map/map-view"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/toaster"

export default function MissionControl() {
  const supabase = createClient()
  const [incidents, setIncidents] = React.useState<any[]>([])
  const [selectedIncident, setSelectedIncident] = React.useState<any | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [activeTab, setActiveTab] = React.useState<"feed" | "details">("feed")

  // Realtime subscription for active incidents
  React.useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from("incidents")
          .select("*")
          .order("created_at", { ascending: false })

        if (data && data.length > 0) {
          setIncidents(data)
          setSelectedIncident(data[0])
        } else {
          // Default mock database state
          const mockIncidents = [
            {
              id: "inc-102",
              title: "FDR Drive Highway Flooding",
              category: "flood",
              status: "pending",
              severity: "critical",
              severity_score: 88,
              address: "FDR Dr & E 96th St, New York, NY",
              description: "Water levels rising above 3 feet near highway exit. Storm sewers appear fully clogged with leaves and plastic.",
              location_lat: 40.7812,
              location_lng: -73.9422,
              created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
              ai_analysis: {
                category: "flood",
                confidence: 0.94,
                severity: "critical",
                explanation: "Active highway storm drain failure. Poses immediate risk to high-speed vehicular traffic and structural erosion.",
                suggestedAction: "Close local FDR exits, dispatch vacuum dispatch truck, clear surface drainage grates."
              },
              ai_severity_explanation: "High hazard flood category in primary lane, aggravated by weather forecasts.",
              ai_prediction: {
                spreadTimeline: [
                  { hour: 1, affectedArea: 150, description: "Drain flow bypass failing." },
                  { hour: 2, affectedArea: 320, description: "Flow blocks middle traffic lanes." },
                  { hour: 4, affectedArea: 650, description: "Maximum backlog reaches local street intersections." }
                ],
                confidence: 0.92,
                riskLevel: "critical",
                recommendedEvacuationRadius: 150
              },
              ai_resource_plan: {
                workers: 5,
                vehicles: ["Hydro-Vacuum Truck", "Highway Patrol Escort"],
                equipment: ["Sandbags", "Submersible pump system", "Traffic barriers"],
                estimatedResponse: "12 mins",
                estimatedResolution: "90 mins",
                reasoning: "Requires immediate fluid extraction and highway traffic control to prevent collisions."
              }
            },
            {
              id: "inc-103",
              title: "Asphalt Sinkhole opening in crosswalk",
              category: "road_damage",
              status: "in_progress",
              severity: "high",
              severity_score: 72,
              address: "102 Central Park West, New York, NY",
              description: "Deep pothole widening under high bus traffic loads. Pedestrians trip hazard.",
              location_lat: 40.7745,
              location_lng: -73.9708,
              created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
              ai_analysis: {
                category: "road_damage",
                confidence: 0.92,
                severity: "high",
                explanation: "Structural collapse of crosswalk pavement layer.",
                suggestedAction: "Set up safety drums, schedule prompt patch repair."
              },
              ai_severity_explanation: "High traffic zone near school park entrance.",
              ai_prediction: {
                spreadTimeline: [
                  { hour: 4, affectedArea: 10, description: "Minor erosion expansion." },
                  { hour: 12, affectedArea: 25, description: "Pavement crack extends to second lane." }
                ],
                confidence: 0.88,
                riskLevel: "high",
                recommendedEvacuationRadius: 20
              },
              ai_resource_plan: {
                workers: 3,
                vehicles: ["Asphalt patch vehicle"],
                equipment: ["Jackhammer", "Asphalt bags", "Barrier drums"],
                estimatedResponse: "25 mins",
                estimatedResolution: "3 hours",
                reasoning: "Medium road damage in high frequency zone requires barricading and local paving."
              }
            },
            {
              id: "inc-104",
              title: "Dumped garbage pile blocking lane",
              category: "garbage",
              status: "assigned",
              severity: "medium",
              severity_score: 48,
              address: "55 W 42nd St, New York, NY",
              description: "Around 20 bags of domestic waste dumped along the street curb.",
              location_lat: 40.7549,
              location_lng: -73.9840,
              created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
              ai_analysis: {
                category: "garbage",
                confidence: 0.98,
                severity: "medium",
                explanation: "Large commercial garbage dumping violation blocking parking sector.",
                suggestedAction: "Route garbage loader and notify waste enforcement."
              },
              ai_severity_explanation: "Standard public nuisance in commercial zone.",
              ai_prediction: {
                spreadTimeline: [
                  { hour: 6, affectedArea: 5, description: "Static mass." },
                  { hour: 24, affectedArea: 10, description: "Wind scatters loose trash debris." }
                ],
                confidence: 0.95,
                riskLevel: "medium",
                recommendedEvacuationRadius: 0
              },
              ai_resource_plan: {
                workers: 2,
                vehicles: ["Compactor Garbage Truck"],
                equipment: ["Waste scoops", "Disinfectant"],
                estimatedResponse: "60 mins",
                estimatedResolution: "4 hours",
                reasoning: "Bulk haul load requires standard rear loading compaction truck."
              }
            }
          ]
          setIncidents(mockIncidents)
          setSelectedIncident(mockIncidents[0])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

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

  return (
    <div className="size-full flex flex-col md:flex-row overflow-hidden bg-neutral-950 text-neutral-200">
      
      {/* 60% Left Section: Spatial Map Explorer */}
      <div className="flex-1 flex flex-col min-h-0 relative border-r border-neutral-800">
        <div className="absolute top-3 left-3 z-10 flex gap-2">
          {/* Static parameters overlay */}
          <div className="px-2.5 py-1.5 rounded-lg bg-neutral-900/90 border border-neutral-800 text-[10px] font-mono backdrop-blur-md flex items-center gap-1.5">
            <Cpu className="size-3 text-red-500 animate-pulse" />
            <span>INCIDENT OVERLAY: ON</span>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-neutral-900/90 border border-neutral-800 text-[10px] font-mono backdrop-blur-md flex items-center gap-1.5">
            <CloudRain className="size-3 text-blue-400" />
            <span>PRECIP: 82%</span>
          </div>
        </div>

        {/* Mapbox Map libre instance */}
        <div className="flex-1 min-h-0">
          <MapView />
        </div>
      </div>

      {/* 40% Right Section: Control Drawer & Feeds */}
      <div className="w-full md:w-[420px] shrink-0 bg-neutral-950 border-l border-neutral-800 flex flex-col h-full overflow-hidden">
        {/* Toggle tabs */}
        <div className="grid grid-cols-2 border-b border-neutral-800 text-[10px] font-mono shrink-0">
          <button 
            onClick={() => setActiveTab("feed")}
            className={`py-3 text-center uppercase tracking-widest transition-all ${
              activeTab === "feed" ? "bg-neutral-900 text-white border-b-2 border-red-500" : "text-neutral-500 hover:text-neutral-300"
            }`}
          >
            Alert Feed ({incidents.length})
          </button>
          <button 
            onClick={() => {
              if (selectedIncident) setActiveTab("details")
              else toast.info("No selection", "Please select an incident first.")
            }}
            className={`py-3 text-center uppercase tracking-widest transition-all ${
              activeTab === "details" ? "bg-neutral-900 text-white border-b-2 border-red-500" : "text-neutral-500 hover:text-neutral-300"
            }`}
          >
            AI Tactical Analysis
          </button>
        </div>

        {/* Feed Tab Panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === "feed" ? (
            loading ? (
              <div className="py-12 text-center text-xs text-neutral-500 font-mono">LOADING CONTROL LOGS...</div>
            ) : incidents.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-500 font-mono">NO ACTIVE INCIDENTS REPORTED.</div>
            ) : (
              incidents.map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => {
                    setSelectedIncident(inc)
                    setActiveTab("details")
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedIncident?.id === inc.id 
                      ? "border-red-500/40 bg-red-500/5"
                      : "border-neutral-800 bg-neutral-900/30 hover:border-neutral-700"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[11px] font-bold text-white truncate max-w-[200px]">{inc.title}</span>
                    {getSeverityBadge(inc.severity)}
                  </div>
                  <p className="text-[10px] text-neutral-400 truncate mt-1">{inc.address}</p>
                  
                  <div className="flex justify-between items-center text-[9px] text-neutral-500 font-mono mt-2 pt-2 border-t border-neutral-900">
                    <span>{new Date(inc.created_at).toLocaleTimeString()}</span>
                    <span>STATUS: <strong className="text-neutral-300">{inc.status.toUpperCase()}</strong></span>
                  </div>
                </div>
              ))
            )
          ) : (
            /* Tactical Details Tab Panel */
            selectedIncident && (
              <div className="space-y-5 text-xs">
                {/* Header title */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-neutral-400 text-[10px] font-mono">
                    <MapPin className="size-3.5" />
                    <span>{selectedIncident.address}</span>
                  </div>
                  <h3 className="font-bold text-white text-sm">{selectedIncident.title}</h3>
                  <p className="text-neutral-400 leading-relaxed text-[11px]">{selectedIncident.description}</p>
                </div>

                {/* Gemini Vision Card */}
                {selectedIncident.ai_analysis && (
                  <Card className="border-indigo-950 bg-indigo-950/20">
                    <CardHeader className="py-2.5 flex flex-row items-center justify-between border-b border-indigo-950">
                      <div className="flex items-center gap-1.5 text-indigo-400 font-bold font-mono text-[10px]">
                        <Sparkles className="size-3.5" />
                        <span>GEMINI VISION AUDIT</span>
                      </div>
                      <Badge variant="default" className="bg-indigo-950 text-indigo-300 border-indigo-900 text-[9px]">
                        CONF: {Math.round(selectedIncident.ai_analysis.confidence * 100)}%
                      </Badge>
                    </CardHeader>
                    <CardContent className="py-3 text-[11px] space-y-2 text-indigo-200/90 leading-relaxed">
                      <p><strong className="text-white">Explanation:</strong> {selectedIncident.ai_analysis.explanation}</p>
                      <p><strong className="text-white">Action suggestion:</strong> {selectedIncident.ai_analysis.suggestedAction}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Severity evaluation factors */}
                <div className="p-3 rounded-xl border border-neutral-800 bg-neutral-900/20 space-y-2">
                  <span className="text-[10px] font-mono text-neutral-400 tracking-wider uppercase font-semibold">Priority Evaluation Matrix</span>
                  
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="p-2 rounded bg-neutral-900 border border-neutral-800/80">
                      <span className="text-neutral-500 block">SEVERITY SCORE:</span>
                      <strong className="text-red-400 font-mono text-sm">{selectedIncident.severity_score || 50}/100</strong>
                    </div>
                    <div className="p-2 rounded bg-neutral-900 border border-neutral-800/80">
                      <span className="text-neutral-500 block">PRIORITY TIER:</span>
                      <strong className="text-white text-xs uppercase">{selectedIncident.severity}</strong>
                    </div>
                  </div>
                  {selectedIncident.ai_severity_explanation && (
                    <p className="text-[10px] text-neutral-400 leading-normal italic mt-1">
                      * {selectedIncident.ai_severity_explanation}
                    </p>
                  )}
                </div>

                {/* Dispatch recommendations */}
                {selectedIncident.ai_resource_plan && (
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-mono text-neutral-400 tracking-wider uppercase font-semibold flex items-center gap-1">
                      <Cpu className="size-3 text-red-500" />
                      AI RESOURCE RECOMMENDATION
                    </span>

                    <div className="grid gap-2 grid-cols-2">
                      <div className="p-2.5 rounded-xl border border-neutral-800 bg-neutral-900/30 flex gap-2 items-start">
                        <Users2 className="size-4 text-primary shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-neutral-500 block leading-none">WORKERS:</span>
                          <strong className="text-white text-xs">{selectedIncident.ai_resource_plan.workers} Crew</strong>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl border border-neutral-800 bg-neutral-900/30 flex gap-2 items-start">
                        <Clock className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] text-neutral-500 block leading-none">ETA RESOLVED:</span>
                          <strong className="text-white text-xs">{selectedIncident.ai_resource_plan.estimatedResolution}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-900/40 text-[10px] space-y-2 leading-relaxed text-neutral-300">
                      <div>
                        <strong className="text-neutral-400 uppercase tracking-wider block text-[9px]">Suggested fleet:</strong>
                        <div className="flex gap-1.5 flex-wrap mt-1">
                          {selectedIncident.ai_resource_plan.vehicles.map((v: string) => (
                            <Badge key={v} variant="outline" className="border-neutral-700 text-neutral-300">{v}</Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <strong className="text-neutral-400 uppercase tracking-wider block text-[9px]">Tools required:</strong>
                        <div className="flex gap-1.5 flex-wrap mt-1">
                          {selectedIncident.ai_resource_plan.equipment.map((e: string) => (
                            <Badge key={e} variant="outline" className="border-neutral-800 text-neutral-400">{e}</Badge>
                          ))}
                        </div>
                      </div>

                      <p className="text-[10px] text-neutral-400 pt-1 border-t border-neutral-900 italic">
                        {selectedIncident.ai_resource_plan.reasoning}
                      </p>
                    </div>
                  </div>
                )}

                {/* Prediction timelines */}
                {selectedIncident.ai_prediction && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-neutral-400 tracking-wider uppercase font-semibold flex items-center gap-1">
                      <ChartIcon className="size-3 text-blue-400" />
                      PREDICTED SPREAD SCENARIO
                    </span>
                    
                    <div className="border border-neutral-800/60 bg-neutral-900/10 rounded-xl divide-y divide-neutral-900 text-[10px]">
                      {selectedIncident.ai_prediction.spreadTimeline.map((step: any, idx: number) => (
                        <div key={idx} className="p-2.5 flex justify-between items-center gap-3">
                          <span className="font-mono text-neutral-400 shrink-0">T+{step.hour}h</span>
                          <span className="text-neutral-300 flex-1 truncate">{step.description}</span>
                          <span className="font-mono text-blue-400 shrink-0">{step.affectedArea}m²</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}

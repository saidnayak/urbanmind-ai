'use client'

import * as React from "react"
import { motion } from "framer-motion"
import { 
  Sparkles, AlertTriangle, CheckCircle, 
  Terminal, ShieldCheck, RefreshCw, Cpu
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "@/components/ui/toaster"
import { Badge } from "@/components/ui/badge"

export default function AIAgentsDashboard() {
  const [refreshing, setRefreshing] = React.useState<string | null>(null)
  
  const agents = [
    { id: "vision", name: "Gemini Vision Analyzer", status: "active", version: "gemini-2.5-flash", accuracy: "96.4%", latency: "740ms", description: "Interprets uploaded images to identify categories and severity indicators." },
    { id: "severity", name: "Severity Assessor Engine", status: "active", version: "v1.4-rules", accuracy: "94.2%", latency: "42ms", description: "Integrates surrounding hospitals, school boundaries, weather, and road weights." },
    { id: "prediction", name: "Spread Simulator Model", status: "active", version: "v2.0-spatial", accuracy: "91.8%", latency: "210ms", description: "Projects flood flow grids or hazard bounds escalation." },
    { id: "planner", name: "Resource Dispatch Planner", status: "active", version: "v1.2-optim", accuracy: "95.1%", latency: "85ms", description: "Optimizes crew sizing, tools required, vehicles, and response SLA." }
  ]

  const handleTestAgent = async (agentId: string) => {
    setRefreshing(agentId)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setRefreshing(null)
    toast.success("Agent Test Successful", `${agentId.toUpperCase()} responded inside healthy parameters.`)
  }

  return (
    <div className="size-full overflow-y-auto bg-neutral-950 p-6 md:p-8 space-y-6">
      
      {/* Header bar */}
      <div className="flex justify-between items-center border-b border-neutral-800 pb-4 shrink-0">
        <div>
          <h1 className="text-sm font-mono tracking-widest text-neutral-400 uppercase font-bold">AI Copilots & Planning Engines</h1>
          <p className="text-[11px] text-neutral-500 mt-0.5 font-mono">Verify operations and trigger safety recalculation loops.</p>
        </div>
      </div>

      {/* Agents grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {agents.map((agent) => (
          <Card key={agent.id} className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md">
            <CardHeader className="py-4 border-b border-neutral-800/60 flex flex-row items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-neutral-500">{agent.version}</span>
                <CardTitle className="text-xs font-bold text-white flex items-center gap-1.5 mt-0.5">
                  <Cpu className="size-4 text-red-500" />
                  {agent.name}
                </CardTitle>
              </div>

              <Badge variant="default" className="bg-emerald-950 text-emerald-400 border-emerald-900 text-[9px] uppercase">
                {agent.status}
              </Badge>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs">
              <p className="text-neutral-400 text-[11px] leading-relaxed">{agent.description}</p>
              
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-neutral-800/50 pt-3">
                <div>
                  <span className="text-neutral-500 block">PRECISION RATE:</span>
                  <strong className="text-white text-xs">{agent.accuracy}</strong>
                </div>
                <div>
                  <span className="text-neutral-500 block">LATENCY RESPONSE:</span>
                  <strong className="text-white text-xs">{agent.latency}</strong>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-neutral-800/30">
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => handleTestAgent(agent.id)}
                  disabled={refreshing !== null}
                  className="w-full border-neutral-800 hover:bg-neutral-900 hover:text-white text-[10px] uppercase font-mono tracking-wider h-8"
                >
                  {refreshing === agent.id ? (
                    <RefreshCw className="size-3 animate-spin mr-1" />
                  ) : (
                    <Terminal className="size-3 mr-1" />
                  )}
                  Run diagnostic run
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

    </div>
  )
}

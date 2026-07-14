'use client'

import * as React from "react"
import { 
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw, Download, BarChart2, Shield, Calendar, Sparkles } from "lucide-react"

// Mock statistics data sets
const trendsData = [
  { date: "Jul 08", flood: 4, road: 18, garbage: 22 },
  { date: "Jul 09", flood: 6, road: 22, garbage: 19 },
  { date: "Jul 10", flood: 15, road: 29, garbage: 31 },
  { date: "Jul 11", flood: 8, road: 14, garbage: 25 },
  { date: "Jul 12", flood: 19, road: 31, garbage: 28 },
  { date: "Jul 13", flood: 24, road: 38, garbage: 35 },
  { date: "Jul 14", flood: 12, road: 25, garbage: 18 }
]

const departmentPerformance = [
  { subject: 'Fire Dept', A: 98, fullMark: 100 },
  { subject: 'Flood Division', A: 85, fullMark: 100 },
  { subject: 'Sanitation', A: 76, fullMark: 100 },
  { subject: 'Roads Division', A: 82, fullMark: 100 },
  { subject: 'Water Works', A: 89, fullMark: 100 },
  { subject: 'Lighting Division', A: 91, fullMark: 100 }
]

const SLAData = [
  { name: 'Fire', target: 1, actual: 1.2 },
  { name: 'Flood', target: 4, actual: 3.8 },
  { name: 'Water', target: 8, actual: 9.1 },
  { name: 'Sanitation', target: 12, actual: 14.5 },
  { name: 'Lighting', target: 24, actual: 20.2 },
  { name: 'Roads', target: 48, actual: 44.1 }
]

export default function AnalyticsDashboard() {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="size-full flex items-center justify-center bg-neutral-950 text-neutral-500 font-mono text-xs">
        INITIALIZING ANALYTICAL INSTRUMENTS...
      </div>
    )
  }

  return (
    <div className="size-full overflow-y-auto bg-neutral-950 p-6 md:p-8 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0 border-b border-neutral-800 pb-4">
        <div>
          <h1 className="text-sm font-mono tracking-widest text-neutral-400 uppercase font-bold">Urban Intelligence Analytics</h1>
          <p className="text-[11px] text-neutral-500 mt-0.5 font-mono">Response indices, SLA margins, and predictive accuracy monitors.</p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="border-neutral-800 text-[10px] font-mono tracking-wider text-neutral-400 hover:text-white hover:bg-neutral-900">
            <Calendar className="size-3.5 mr-1" />
            L7 Days
          </Button>
          <Button variant="outline" size="sm" className="border-neutral-800 text-[10px] font-mono tracking-wider text-neutral-400 hover:text-white hover:bg-neutral-900">
            <Download className="size-3.5 mr-1" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Grid: 3 metrics charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Trend Area Chart */}
        <Card className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md">
          <CardHeader className="py-4 border-b border-neutral-800/60">
            <CardTitle className="text-xs font-mono text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
              <BarChart2 className="size-4 text-red-500" />
              7-Day Incident Frequency trends
            </CardTitle>
            <CardDescription className="text-[10px] text-neutral-500 font-mono">Comparing daily occurrences by categories.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFlood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRoad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#525252" fontSize={10} tickLine={false} />
                <YAxis stroke="#525252" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#171717", borderColor: "#262626", fontSize: 10 }} />
                <Area type="monotone" dataKey="flood" name="Floods" stroke="#3b82f6" fillOpacity={1} fill="url(#colorFlood)" strokeWidth={1.5} />
                <Area type="monotone" dataKey="road" name="Road Damage" stroke="#10b981" fillOpacity={1} fill="url(#colorRoad)" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* SLA response chart */}
        <Card className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md">
          <CardHeader className="py-4 border-b border-neutral-800/60">
            <CardTitle className="text-xs font-mono text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
              <Shield className="size-4 text-emerald-500" />
              Target SLA vs Actual response time
            </CardTitle>
            <CardDescription className="text-[10px] text-neutral-500 font-mono">Hours elapsed from report trigger to crew closure.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SLAData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="name" stroke="#525252" fontSize={10} tickLine={false} />
                <YAxis stroke="#525252" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#171717", borderColor: "#262626", fontSize: 10 }} />
                <Bar dataKey="target" name="Target SLA (h)" fill="#525252" radius={[3, 3, 0, 0]} />
                <Bar dataKey="actual" name="Actual (h)" fill="#ef4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Radar department indices */}
        <Card className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md">
          <CardHeader className="py-4 border-b border-neutral-800/60">
            <CardTitle className="text-xs font-mono text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
              <Sparkles className="size-4 text-indigo-400" />
              Department Response Index
            </CardTitle>
            <CardDescription className="text-[10px] text-neutral-500 font-mono">Quality audit scores (out of 100).</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 h-[260px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={departmentPerformance}>
                <PolarGrid stroke="#262626" />
                <PolarAngleAxis dataKey="subject" stroke="#737373" fontSize={9} />
                <PolarRadiusAxis stroke="#262626" angle={30} domain={[0, 100]} fontSize={9} />
                <Radar name="Index score" dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* System audit log list */}
        <Card className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md">
          <CardHeader className="py-4 border-b border-neutral-800/60">
            <CardTitle className="text-xs font-mono text-neutral-400 tracking-wider uppercase">Prediction Accuracy Indexes</CardTitle>
            <CardDescription className="text-[10px] text-neutral-500 font-mono">Comparison of AI prediction model spreads vs physical reports.</CardDescription>
          </CardHeader>
          <CardContent className="p-4 text-xs font-mono text-neutral-400 space-y-3.5">
            <div className="flex justify-between items-center border-b border-neutral-900 pb-2">
              <span>FLOOD SPREAD MODEL:</span>
              <strong className="text-emerald-400 font-bold">92.4% ACCURACY</strong>
            </div>
            <div className="flex justify-between items-center border-b border-neutral-900 pb-2">
              <span>FIRE DYNAMICS MODEL:</span>
              <strong className="text-emerald-400 font-bold">88.9% ACCURACY</strong>
            </div>
            <div className="flex justify-between items-center border-b border-neutral-900 pb-2">
              <span>GARBAGE ACCUMULATION TIMELINES:</span>
              <strong className="text-yellow-400 font-bold">78.1% ACCURACY</strong>
            </div>
            <div className="flex justify-between items-center pb-1">
              <span>TRAFFIC IMPACT PROJECTION:</span>
              <strong className="text-emerald-400 font-bold">94.8% ACCURACY</strong>
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  )
}

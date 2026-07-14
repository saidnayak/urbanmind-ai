'use client'

import * as React from "react"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Info,
  MapPin,
  Activity,
  Trees,
  Wind
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface SummaryCard {
  id: string
  label: string
  value: string
  change: string
  status: string
}

interface AnalyticsData {
  walkabilityTrend: Array<{ month: string; score: number }>
  transitAccess: Array<{ mode: string; efficiency: number; score: number }>
  environmentalScores: Array<{ area: string; airQuality: number; greenSpace: number; noiseLevel: number }>
  summaryCards: Array<SummaryCard>
}

/**
 * Recharts Analytics Dashboard feature view.
 */
export function AnalyticsView() {
  const [data, setData] = React.useState<AnalyticsData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
    const fetchAnalytics = async () => {
      try {
        const res = await fetch("/api/analytics")
        if (res.ok) {
          const json = await res.json()
          setData(json)
        }
      } catch (err) {
        console.error("Error fetching analytics data", err)
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  if (!mounted) return null

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Loading grids */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-border/40">
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-7 w-32 mb-1" />
                <Skeleton className="h-3 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        
        {/* Loading charts */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-border/40">
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[250px] w-full" />
            </CardContent>
          </Card>
          <Card className="border-border/40">
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[250px] w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const getStatusIcon = (id: string) => {
    switch (id) {
      case "walkability":
        return <Activity className="size-4 text-indigo-500" />
      case "transit":
        return <MapPin className="size-4 text-blue-500" />
      case "greenery":
        return <Trees className="size-4 text-emerald-500" />
      default:
        return <Wind className="size-4 text-teal-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data?.summaryCards.map((card) => {
          const isPositive = card.status === "positive"
          const isNegative = card.status === "negative"

          return (
            <Card key={card.id} className="border-border/40 hoverGlow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  {card.label}
                </span>
                {getStatusIcon(card.id)}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tracking-tight">{card.value}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  {isPositive && <TrendingUp className="size-3.5 text-emerald-500" />}
                  {isNegative && <TrendingDown className="size-3.5 text-destructive" />}
                  {!isPositive && !isNegative && <Info className="size-3.5 text-muted-foreground" />}
                  <span
                    className={cn(
                      "text-xs font-medium",
                      isPositive && "text-emerald-500",
                      isNegative && "text-destructive",
                      !isPositive && !isNegative && "text-muted-foreground"
                    )}
                  >
                    {card.change}
                  </span>
                  <span className="text-[10px] text-muted-foreground ml-0.5">vs last quarter</span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts Panel */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Walkability Trend Area Chart */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-sm font-semibold tracking-tight">Development Score Trend</CardTitle>
            <CardDescription className="text-xs">
              Simulated average city-wide score over the last 6 months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data?.walkabilityTrend}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} style={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <YAxis domain={[50, 100]} tickLine={false} axisLine={false} style={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: 8,
                      fontSize: 12
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorScore)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Transit Networks Bar Chart */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-sm font-semibold tracking-tight">Transit Network Efficiency</CardTitle>
            <CardDescription className="text-xs">
              Comparison of capacity efficiency and performance index.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data?.transitAccess}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="mode" tickLine={false} axisLine={false} style={{ fontSize: 9, fill: "var(--muted-foreground)" }} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} style={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: 8,
                      fontSize: 12
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="efficiency" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} name="Capacity Ratio (%)" />
                  <Bar dataKey="score" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} name="Performance Score" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Environmental Scores Line Chart */}
        <Card className="border-border/40 md:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold tracking-tight">District Environmental Indicators</CardTitle>
            <CardDescription className="text-xs">
              Spatial comparison of air quality, greenery metrics, and noise levels.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data?.environmentalScores}
                  margin={{ top: 10, right: 20, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="area" tickLine={false} axisLine={false} style={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} style={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: 8,
                      fontSize: 12
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="airQuality" stroke="var(--color-chart-2)" strokeWidth={2.5} activeDot={{ r: 6 }} name="Air Quality Index" />
                  <Line type="monotone" dataKey="greenSpace" stroke="var(--color-chart-5)" strokeWidth={2.5} name="Green Space Ratio" />
                  <Line type="monotone" dataKey="noiseLevel" stroke="var(--color-destructive)" strokeWidth={2} strokeDasharray="5 5" name="Noise Pollution level" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

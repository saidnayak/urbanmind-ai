import { NextResponse } from "next/server"

/**
 * API Route Handler to fetch UrbanMind AI analytics metrics.
 * GET /api/analytics
 */
export async function GET() {
  // Simulate database query latency
  await new Promise((resolve) => setTimeout(resolve, 300))

  const analyticsData = {
    walkabilityTrend: [
      { month: "Jan", score: 68 },
      { month: "Feb", score: 70 },
      { month: "Mar", score: 71 },
      { month: "Apr", score: 75 },
      { month: "May", score: 78 },
      { month: "Jun", score: 82 },
    ],
    transitAccess: [
      { mode: "Metro Subways", efficiency: 84, score: 88 },
      { mode: "Bus Networks", efficiency: 65, score: 72 },
      { mode: "Bicycle Lanes", efficiency: 48, score: 60 },
      { mode: "Pedestrian Paths", efficiency: 74, score: 81 },
      { mode: "Shared Micro-Mobility", efficiency: 58, score: 65 },
    ],
    environmentalScores: [
      { area: "Downtown", airQuality: 82, greenSpace: 34, noiseLevel: 75 },
      { area: "Midtown", airQuality: 74, greenSpace: 48, noiseLevel: 68 },
      { area: "North District", airQuality: 91, greenSpace: 84, noiseLevel: 32 },
      { area: "West Waterfront", airQuality: 86, greenSpace: 60, noiseLevel: 50 },
      { area: "South Industrial", airQuality: 45, greenSpace: 12, noiseLevel: 88 },
    ],
    summaryCards: [
      { id: "walkability", label: "Average Walkability", value: "74.6 / 100", change: "+4.2%", status: "positive" },
      { id: "transit", label: "Transit Coverage", value: "78.4%", change: "+2.1%", status: "positive" },
      { id: "greenery", label: "Green Space Ratio", value: "47.6%", change: "+0.8%", status: "neutral" },
      { id: "air_quality", label: "Avg Air Quality Index", value: "75.6 AQI", change: "-8.4%", status: "negative" }
    ]
  }

  return NextResponse.json(analyticsData)
}

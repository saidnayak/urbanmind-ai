import { NextRequest, NextResponse } from "next/server"
import { generateSpreadPrediction } from "@/lib/ai/prediction-engine"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { category, lat, lng, severityScore, weather } = body

    if (!category || lat === undefined || lng === undefined) {
      return NextResponse.json({ error: "Missing required coordinates or category" }, { status: 400 })
    }

    const prediction = await generateSpreadPrediction(
      category,
      lat,
      lng,
      severityScore || 50,
      weather || "clear"
    )

    return NextResponse.json({ result: prediction })
  } catch (err: any) {
    console.error("Error in /api/ai/predict:", err)
    return NextResponse.json({ error: err.message || "Failed to generate prediction" }, { status: 500 })
  }
}

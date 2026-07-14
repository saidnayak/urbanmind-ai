import { NextRequest, NextResponse } from "next/server"
import { calculateSeverity as calc } from "@/lib/ai/severity-engine"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { category, factors } = body

    if (!category || !factors) {
      return NextResponse.json({ error: "Missing category or factors parameters" }, { status: 400 })
    }

    const evaluation = calc(category, factors)
    return NextResponse.json({ result: evaluation })
  } catch (err: any) {
    console.error("Error in /api/ai/severity:", err)
    return NextResponse.json({ error: err.message || "Failed to calculate severity" }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from "next/server"
import { generateDispatchPlan } from "@/lib/ai/resource-planner"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { category, priority, severityScore } = body

    if (!category || !priority) {
      return NextResponse.json({ error: "Missing category or priority values" }, { status: 400 })
    }

    const plan = generateDispatchPlan(category, priority, severityScore || 50)
    return NextResponse.json({ result: plan })
  } catch (err: any) {
    console.error("Error in /api/ai/plan-resources:", err)
    return NextResponse.json({ error: err.message || "Failed to generate resource plan" }, { status: 500 })
  }
}

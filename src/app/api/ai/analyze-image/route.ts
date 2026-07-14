import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { analyzeIncidentImage } from "@/lib/ai/gemini-vision"

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Parse the body
    const body = await req.json()
    const { image, mimeType } = body

    if (!image) {
      return NextResponse.json({ error: "Missing image data" }, { status: 400 })
    }

    // Clean base64 header if present
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "")
    const result = await analyzeIncidentImage(base64Data, mimeType || "image/jpeg")

    return NextResponse.json({ result })
  } catch (err: any) {
    console.error("Error in /api/ai/analyze-image:", err)
    return NextResponse.json({ error: err.message || "Failed to analyze image" }, { status: 500 })
  }
}

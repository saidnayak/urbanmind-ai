import type { IncidentCategory, IncidentSeverity } from "../types/database"

export interface GeminiVisionResult {
  category: IncidentCategory
  confidence: number
  severity: IncidentSeverity
  explanation: string
  suggestedAction: string
}

/**
 * Analyzes an image using the Gemini API.
 * Accepts base64 encoded image data (without prefix).
 */
export async function analyzeIncidentImage(
  base64Data: string,
  mimeType: string = "image/jpeg"
): Promise<GeminiVisionResult> {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey || apiKey.startsWith("mock-")) {
    console.log("No Gemini API key found, running image analysis fallback simulation...")
    await new Promise((resolve) => setTimeout(resolve, 1500))
    return getMockFallbackResult()
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`
    const prompt = `Analyze this image of an urban city maintenance or safety issue. 
Detect which of these categories it belongs to: flood, fire, garbage, road_damage, water_leakage, streetlight, or other.
Estimate severity (critical, high, medium, low) based on public safety impact, calculate confidence score (0 to 1), write a brief explanation, and suggest an actionable mitigation response.
Return STRICTLY a JSON object with the following fields:
{
  "category": "flood" | "fire" | "garbage" | "road_damage" | "water_leakage" | "streetlight" | "other",
  "confidence": number,
  "severity": "critical" | "high" | "medium" | "low",
  "explanation": "text string...",
  "suggestedAction": "text string..."
}`

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Gemini API call failed:", errorText)
      throw new Error(`Gemini API error: ${response.statusText}`)
    }

    const json = await response.json()
    const textResult = json.candidates?.[0]?.content?.parts?.[0]?.text
    if (!textResult) {
      throw new Error("Empty candidate result returned from Gemini.")
    }

    const parsed: GeminiVisionResult = JSON.parse(textResult.trim())
    return parsed
  } catch (err) {
    console.error("Failed in analyzeIncidentImage:", err)
    return getMockFallbackResult()
  }
}

function getMockFallbackResult(): GeminiVisionResult {
  const mockOptions: GeminiVisionResult[] = [
    {
      category: "road_damage",
      confidence: 0.94,
      severity: "high",
      explanation: "Image analysis indicates severe asphalt decay and structural crumbling creating a deep pothole. Impedes safe traffic and risks vehicular alignment damage.",
      suggestedAction: "Dispatch paving crew with cold-mix asphalt patch fill and deploy safety cones."
    },
    {
      category: "garbage",
      confidence: 0.97,
      severity: "medium",
      explanation: "Multiple bags of domestic waste piled outside designated receptacles, obstructing pedestrian sidewalks and attracting pests.",
      suggestedAction: "Route sanitation collection truck for immediate municipal cleanup."
    },
    {
      category: "flood",
      confidence: 0.89,
      severity: "critical",
      explanation: "Significant storm-water accumulation exceeding sidewalk curb thresholds. Storm drain inlets appear obstructed by organic debris.",
      suggestedAction: "Alert municipal hydraulic dispatch. Clear surface grating debris immediately."
    }
  ]

  return mockOptions[Math.floor(Math.random() * mockOptions.length)]
}

import type { IncidentCategory, IncidentSeverity } from "../types/database"

export interface PredictionResult {
  confidence: number
  riskLevel: IncidentSeverity
  recommendedEvacuationRadius: number // meters
  futureAffectedArea: any // GeoJSON FeatureCollection
  spreadTimeline: Array<{
    hour: number
    affectedArea: number // square meters
    description: string
  }>
}

/**
 * Predicts the timeline and area spread of an incident based on meteorological and terrain assumptions.
 */
export async function generateSpreadPrediction(
  category: IncidentCategory,
  lat: number,
  lng: number,
  severityScore: number,
  weather: string = "rainy"
): Promise<PredictionResult> {
  // Mock delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  const baseRadius = severityScore * 2 // Base diameter modifier
  const confidence = Math.round((95 - severityScore / 4) * 100) / 10000 // Between 0.7 and 0.95

  let riskLevel: IncidentSeverity = "low"
  if (severityScore >= 80) riskLevel = "critical"
  else if (severityScore >= 60) riskLevel = "high"
  else if (severityScore >= 35) riskLevel = "medium"

  let recommendedEvacuationRadius = 0
  if (category === "fire") recommendedEvacuationRadius = severityScore * 5
  else if (category === "flood") recommendedEvacuationRadius = severityScore * 3

  // Generate a spread timeline for the next 12 hours
  const spreadTimeline = []
  let currentArea = severityScore * 1.5

  const timelineSteps = [1, 2, 4, 8, 12, 24]
  for (const hour of timelineSteps) {
    let growthRate = 1.15 // default growth hourly
    if (category === "flood" && weather === "stormy") growthRate = 1.85
    else if (category === "fire") growthRate = 2.1
    else if (category === "garbage") growthRate = 1.04

    currentArea = Math.round(currentArea * Math.pow(growthRate, hour / 4))
    
    let description = "Initial reporting threshold reached."
    if (hour === 2) description = "Gradual expansion into immediate gutters and sidewalk corridors."
    else if (hour === 4) description = "Potential localized service delays / containment requirements active."
    else if (hour === 8) description = "Secondary sector contamination risks detected."
    else if (hour === 12) description = "Peak saturation buffer thresholds reached."
    else if (hour === 24) description = "Full stabilization under assuming standard dispatch timeline delays."

    spreadTimeline.push({
      hour,
      affectedArea: currentArea,
      description
    })
  }

  // Build simulated future affected area GeoJSON
  const futureAffectedArea = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {
          risk: riskLevel,
          hoursElapsed: 12
        },
        geometry: {
          type: "Polygon",
          coordinates: [
            createBufferedCircleCoords(lat, lng, baseRadius * 3)
          ]
        }
      },
      {
        type: "Feature",
        properties: {
          risk: "medium",
          hoursElapsed: 24
        },
        geometry: {
          type: "Polygon",
          coordinates: [
            createBufferedCircleCoords(lat, lng, baseRadius * 5)
          ]
        }
      }
    ]
  }

  return {
    confidence,
    riskLevel,
    recommendedEvacuationRadius,
    futureAffectedArea,
    spreadTimeline
  }
}

// Generate simple circular polygon vertices around center coordinates
function createBufferedCircleCoords(lat: number, lng: number, radiusMeters: number): number[][] {
  const coords: number[][] = []
  const steps = 16
  const earthRadius = 6371000 // meters

  for (let i = 0; i <= steps; i++) {
    const angle = (i * 2 * Math.PI) / steps
    const dx = radiusMeters * Math.cos(angle)
    const dy = radiusMeters * Math.sin(angle)

    const newLat = lat + (dy / earthRadius) * (180 / Math.PI)
    const newLng = lng + ((dx / earthRadius) * (180 / Math.PI)) / Math.cos((lat * Math.PI) / 180)
    coords.push([newLng, newLat])
  }

  return coords
}

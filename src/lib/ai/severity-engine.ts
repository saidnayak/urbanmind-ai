import type { IncidentCategory, IncidentSeverity } from "../types/database"

export interface SeverityFactors {
  populationDensity: number // 0 to 100
  trafficFlow: number // 0 to 100
  nearbySchools: number // count
  nearbyHospitals: number // count
  weatherCondition: "clear" | "rainy" | "snowy" | "stormy" | "windy"
  complaintCount: number
  roadImportance: "primary" | "secondary" | "local"
}

export interface SeverityEvaluation {
  priority: "critical" | "high" | "medium" | "low"
  score: number // 0 to 100
  explanation: string
}

/**
 * Calculates priority, severity score and details explanation based on surrounding context inputs.
 */
export function calculateSeverity(
  category: IncidentCategory,
  factors: SeverityFactors
): SeverityEvaluation {
  let score = 30 // Base score

  // 1. Category weights
  const categoryWeights: Record<IncidentCategory, number> = {
    fire: 40,
    flood: 35,
    water_leakage: 20,
    road_damage: 15,
    streetlight: 10,
    garbage: 8,
    other: 5
  }
  score += categoryWeights[category] || 10

  // 2. Proximity to schools and hospitals
  score += factors.nearbyHospitals * 12
  score += factors.nearbySchools * 7

  // 3. Infrastructure & Traffic
  if (factors.roadImportance === "primary") score += 15
  else if (factors.roadImportance === "secondary") score += 8
  
  score += (factors.trafficFlow / 100) * 10
  score += (factors.populationDensity / 100) * 8

  // 4. Weather multiplier
  const weatherModifiers: Record<SeverityFactors["weatherCondition"], number> = {
    stormy: 20,
    rainy: 10,
    snowy: 12,
    windy: 5,
    clear: 0
  }
  score += weatherModifiers[factors.weatherCondition] || 0

  // 5. Volume escalation
  score += Math.min(factors.complaintCount * 2, 10)

  // Cap at 100, floor at 0
  score = Math.max(0, Math.min(100, Math.round(score)))

  // Determine label priority
  let priority: "critical" | "high" | "medium" | "low" = "low"
  if (score >= 85) priority = "critical"
  else if (score >= 65) priority = "high"
  else if (score >= 40) priority = "medium"

  // Draft explanation
  let explanation = `Severity Score of ${score}/100 is computed via `
  const reasons = []
  if (category === "fire" || category === "flood") reasons.push(`high-hazard category risk (${category})`)
  if (factors.nearbyHospitals > 0) reasons.push(`${factors.nearbyHospitals} hospital(s) within immediate zone`)
  if (factors.nearbySchools > 0) reasons.push(`${factors.nearbySchools} school(s) inside spatial buffer`)
  if (factors.roadImportance === "primary") reasons.push("location on critical arterial route")
  if (factors.weatherCondition === "stormy" || factors.weatherCondition === "rainy") {
    reasons.push(`compounding hazardous weather context (${factors.weatherCondition})`)
  }

  if (reasons.length > 0) {
    explanation += reasons.join(", ") + "."
  } else {
    explanation += "standard low-exposure community report filters."
  }

  return {
    priority,
    score,
    explanation
  }
}

import type { IncidentCategory } from "../types/database"

export interface ProximityCheckInput {
  lat: number
  lng: number
  category: IncidentCategory
  description: string
  created_at?: string
}

export interface DuplicateDetectionResult {
  isDuplicate: boolean
  groupId?: string
  mergedCount: number
  primaryIncidentTitle?: string
  explanation?: string
}

/**
 * Calculates distance between two coordinates in meters.
 */
function getCoordinateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3 // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180
  const phi2 = (lat2 * Math.PI) / 180
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c // distance in meters
}

/**
 * Basic string similarity check (Levenshtein distance).
 */
function stringSimilarity(s1: string, s2: string): number {
  let longer = s1
  let shorter = s2
  if (s1.length < s2.length) {
    longer = s2
    shorter = s1
  }
  const longerLength = longer.length
  if (longerLength === 0) {
    return 1.0
  }
  return (longerLength - editDistance(longer, shorter)) / parseFloat(longerLength.toString())
}

function editDistance(s1: string, s2: string): number {
  s1 = s1.toLowerCase()
  s2 = s2.toLowerCase()

  const costs = []
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) costs[j] = j
      else {
        if (j > 0) {
          let newValue = costs[j - 1]
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1
          }
          costs[j - 1] = lastValue
          lastValue = newValue
        }
      }
    }
    if (i > 0) costs[s2.length] = lastValue
  }
  return costs[s2.length]
}

/**
 * Checks if the incident is a duplicate of any existing active incident.
 */
export async function detectDuplicateIncident(
  input: ProximityCheckInput,
  existingIncidents: any[]
): Promise<DuplicateDetectionResult> {
  const DISTANCE_THRESHOLD = 200 // meters
  const TIME_THRESHOLD_HOURS = 24

  for (const inc of existingIncidents) {
    // 1. Category must match
    if (inc.category !== input.category) continue

    // 2. Spatial check
    if (inc.location_lat && inc.location_lng) {
      const distance = getCoordinateDistance(
        input.lat,
        input.lng,
        inc.location_lat,
        inc.location_lng
      )
      
      if (distance <= DISTANCE_THRESHOLD) {
        // 3. Time check (within 24 hours)
        const newTime = new Date(input.created_at || Date.now()).getTime()
        const oldTime = new Date(inc.created_at).getTime()
        const diffHours = Math.abs(newTime - oldTime) / 3600000

        if (diffHours <= TIME_THRESHOLD_HOURS) {
          // 4. Semantic check (optional validation threshold)
          const descSimilarity = stringSimilarity(input.description || "", inc.description || "")

          if (descSimilarity >= 0.4 || input.description.length < 5) {
            return {
              isDuplicate: true,
              groupId: inc.duplicate_group_id || inc.id,
              mergedCount: (inc.merged_count || 0) + 1,
              primaryIncidentTitle: inc.title || `Duplicate of Inc-${inc.id.slice(0, 4)}`,
              explanation: `A similar issue (${inc.category}) was already logged at this intersection (${Math.round(distance)} meters away) less than ${Math.round(diffHours)} hours ago.`
            }
          }
        }
      }
    }
  }

  return {
    isDuplicate: false,
    mergedCount: 0
  }
}

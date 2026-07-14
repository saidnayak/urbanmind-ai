import type { IncidentCategory, IncidentSeverity } from "../types/database"

export interface DispatchPlan {
  workers: number
  vehicles: string[]
  equipment: string[]
  estimatedResponse: string // e.g. "12 mins"
  estimatedResolution: string // e.g. "2 hours"
  reasoning: string
}

/**
 * Recommends resources and SLA timelines for municipal dispatch.
 */
export function generateDispatchPlan(
  category: IncidentCategory,
  priority: "critical" | "high" | "medium" | "low",
  severityScore: number
): DispatchPlan {
  let workers = 2
  let vehicles: string[] = ["Standard Utility Truck"]
  let equipment: string[] = ["First-Aid Kit", "Communication Radios", "Traffic Cones"]
  let estimatedResponse = "45 mins"
  let estimatedResolution = "4 hours"
  let reasoning = "Standard dispatch SLA profile initialized."

  // 1. Set response speed based on priority
  if (priority === "critical") {
    estimatedResponse = "12 mins"
    estimatedResolution = "90 mins"
  } else if (priority === "high") {
    estimatedResponse = "25 mins"
    estimatedResolution = "3 hours"
  } else if (priority === "medium") {
    estimatedResponse = "60 mins"
    estimatedResolution = "6 hours"
  } else {
    estimatedResponse = "120 mins"
    estimatedResolution = "24 hours"
  }

  // 2. Resource adjustments based on category and severity score
  switch (category) {
    case "fire":
      workers = Math.max(4, Math.round(severityScore / 15))
      vehicles = ["Pumper Fire Truck", "Emergency Support Van"]
      equipment = ["Water Cannon", "Hose Reels", "Breathing Apparatus", "Thermal Camera"]
      reasoning = `High-risk thermal event requires fire containment squad. Dispatching ${workers} crew members with specialized fire suppression equipment.`
      break

    case "flood":
      workers = Math.max(3, Math.round(severityScore / 20))
      vehicles = ["Heavy Duty Hydro-Vacuum Truck", "Municipal Utility Flatbed"]
      equipment = ["Submersible Water Pumps", "Sandbags", "Suction Hoses", "Flood Barriers"]
      reasoning = `Aqueous flow backup requires high-capacity pumping machinery. Mobilizing sandbag barricades to redirect surface flow.`
      break

    case "water_leakage":
      workers = 3
      vehicles = ["Plumbing Service Van"]
      equipment = ["Leak Correlator Finder", "Pipe Repair Clamps", "Sewer Cameras"]
      reasoning = "Subsurface utility leak detected. Dispatching diagnostic technicians with acoustic correlation systems."
      break

    case "road_damage":
      workers = Math.max(2, Math.round(severityScore / 25))
      vehicles = ["Asphalt Repair Flatbed", "Light Roller Compactor"]
      equipment = ["Jackhammer", "Cold Asphalt Bags", "Safety Barricades", "Tar Kettle"]
      reasoning = "Pavement surface failure requires patch repair crew. Setting up safety barricades to isolate the work zone."
      break

    case "garbage":
      workers = 2
      vehicles = ["Rear-Loader Garbage Truck"]
      equipment = ["Heavy Waste Grapples", "Disinfectant Sprayers", "Industrial Trash Bags"]
      reasoning = "Sanitation pile-up reported. Routing heavy waste vehicle for direct mechanical scoop and chemical wash."
      break

    case "streetlight":
      workers = 1
      vehicles = ["Aerial Lift Bucket Truck"]
      equipment = ["LED Luminaire Assembly", "Digital Multimeter", "Insulated Hand Tools"]
      reasoning = "Electrical lighting outage. Dispatching bucket lift technician for utility pole bulb/transformer swap."
      break

    default:
      workers = 2
      vehicles = ["Standard Utility Truck"]
      equipment = ["General Hand Tools", "Safety Signage"]
      reasoning = "Standard structural inspection or clean up requested. Dispatching two support team members."
  }

  return {
    workers,
    vehicles,
    equipment,
    estimatedResponse,
    estimatedResolution,
    reasoning
  }
}

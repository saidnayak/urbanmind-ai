import { NextResponse } from "next/server"

/**
 * API Route Handler to fetch UrbanMind AI GeoJSON layers for MapLibre.
 * GET /api/layers
 */
export async function GET() {
  // Simulate database latency
  await new Promise((resolve) => setTimeout(resolve, 300))

  const geoJsonLayers = [
    {
      id: "parks-layer",
      name: "Urban Green Spaces",
      type: "geojson",
      layerType: "fill",
      visible: true,
      color: "#10B981",
      opacity: 0.6,
      data: {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "Central Park", type: "park", area_acres: 843 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-73.973, 40.764],
                  [-73.981, 40.768],
                  [-73.958, 40.800],
                  [-73.949, 40.797],
                  [-73.973, 40.764]
                ]
              ]
            }
          },
          {
            type: "Feature",
            properties: { name: "Bryant Park", type: "plaza", area_acres: 9.6 },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-73.984, 40.753],
                  [-73.983, 40.752],
                  [-73.981, 40.753],
                  [-73.982, 40.754],
                  [-73.984, 40.753]
                ]
              ]
            }
          }
        ]
      }
    },
    {
      id: "transit-layer",
      name: "Metro Subway Access Hubs",
      type: "geojson",
      layerType: "circle",
      visible: true,
      color: "#3B82F6",
      opacity: 0.85,
      data: {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: { name: "Times Square - 42 St", lines: "N,Q,R,W,1,2,3,7,S", daily_riders: 180000 },
            geometry: { type: "Point", coordinates: [-73.9868, 40.7549] }
          },
          {
            type: "Feature",
            properties: { name: "Grand Central - 42 St", lines: "4,5,6,7,S", daily_riders: 145000 },
            geometry: { type: "Point", coordinates: [-73.9765, 40.7527] }
          },
          {
            type: "Feature",
            properties: { name: "Penn Station - 34 St", lines: "A,C,E,1,2,3", daily_riders: 160000 },
            geometry: { type: "Point", coordinates: [-73.9915, 40.7505] }
          },
          {
            type: "Feature",
            properties: { name: "Columbus Circle - 59 St", lines: "A,C,B,D,1", daily_riders: 72000 },
            geometry: { type: "Point", coordinates: [-73.9819, 40.7681] }
          }
        ]
      }
    }
  ]

  return NextResponse.json(geoJsonLayers)
}

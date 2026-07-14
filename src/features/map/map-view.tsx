'use client'

import * as React from "react"
import { Compass, Layers, Eye, EyeOff, Search, ZoomIn, ZoomOut, MapPin } from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

// Import CSS inside a useEffect or load globally. We'll load the CSS style dynamically in useEffect.
interface MapLayer {
  id: string
  name: string
  type: string
  layerType: string
  visible: boolean
  color: string
  opacity: number
  data: any
}

/**
 * Interactive Spatial Map feature component using MapLibre GL and OpenStreetMap.
 */
export function MapView() {
  const mapContainerRef = React.useRef<HTMLDivElement>(null)
  const mapRef = React.useRef<any>(null)
  
  const [layers, setLayers] = React.useState<MapLayer[]>([])
  const [loading, setLoading] = React.useState(true)
  const [selectedFeature, setSelectedFeature] = React.useState<any>(null)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [mapLoaded, setMapLoaded] = React.useState(false)

  // 1. Fetch layers from API
  React.useEffect(() => {
    const fetchLayers = async () => {
      try {
        const res = await fetch("/api/layers")
        if (res.ok) {
          const data = await res.json()
          setLayers(data)
        }
      } catch (err) {
        console.error("Error loading map layers:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchLayers()
  }, [])

  // 2. Initialize MapLibre GL map
  React.useEffect(() => {
    if (loading || !mapContainerRef.current) return

    let isMounted = true
    let mapInstance: any = null

    const initMap = async () => {
      try {
        // Dynamically import maplibre-gl to bypass SSR window errors
        const maplibregl = (await import("maplibre-gl")).default
        
        // Dynamically inject stylesheet
        if (!document.getElementById("maplibre-css")) {
          const link = document.createElement("link")
          link.id = "maplibre-css"
          link.rel = "stylesheet"
          link.href = "https://unpkg.com/maplibre-gl@4.3.0/dist/maplibre-gl.css"
          document.head.appendChild(link)
        }

        if (!isMounted) return

        mapInstance = new maplibregl.Map({
          container: mapContainerRef.current!,
          style: {
            version: 8,
            sources: {
              "osm-raster": {
                type: "raster",
                tiles: [
                  "https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png"
                ],
                tileSize: 256,
                attribution: "&copy; OpenStreetMap contributors &copy; CARTO"
              }
            },
            layers: [
              {
                id: "osm-layer",
                type: "raster",
                source: "osm-raster",
                minzoom: 0,
                maxzoom: 19
              }
            ]
          },
          center: [-73.980, 40.760], // Default center around Manhattan
          zoom: 12.5,
          pitch: 30, // Tilt map for premium 3D urban aesthetic
        })

        mapRef.current = mapInstance

        mapInstance.on("load", () => {
          if (!isMounted) return
          setMapLoaded(true)
          
          // Add zoom and rotation controls
          mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right")
        })

      } catch (err) {
        console.error("Failed to initialize map:", err)
      }
    }

    initMap()

    return () => {
      isMounted = false
      if (mapInstance) {
        mapInstance.remove()
      }
    }
  }, [loading])

  // 3. Render sources and layers when map is ready and layers list updates
  React.useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded) return

    layers.forEach((layer) => {
      // Manage Source
      if (!map.getSource(layer.id)) {
        map.addSource(layer.id, {
          type: "geojson",
          data: layer.data
        })
      } else {
        map.getSource(layer.id).setData(layer.data)
      }

      // Manage Visual Layer
      if (!map.getLayer(layer.id)) {
        if (layer.layerType === "fill") {
          map.addLayer({
            id: layer.id,
            type: "fill",
            source: layer.id,
            paint: {
              "fill-color": layer.color,
              "fill-opacity": layer.visible ? layer.opacity : 0
            }
          })

          // Add clicked listeners
          map.on("click", layer.id, (e: any) => {
            if (e.features && e.features.length > 0) {
              const properties = e.features[0].properties
              setSelectedFeature({
                name: properties.name,
                type: properties.type || "Park Layer",
                meta: properties
              })
            }
          })
        } else if (layer.layerType === "circle") {
          map.addLayer({
            id: layer.id,
            type: "circle",
            source: layer.id,
            paint: {
              "circle-color": layer.color,
              "circle-radius": 8,
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 1.5,
              "circle-opacity": layer.visible ? layer.opacity : 0,
              "circle-stroke-opacity": layer.visible ? 1 : 0
            }
          })

          map.on("click", layer.id, (e: any) => {
            if (e.features && e.features.length > 0) {
              const properties = e.features[0].properties
              setSelectedFeature({
                name: properties.name,
                type: "Transit Hub",
                meta: properties
              })
            }
          })
        }
      } else {
        // Toggle opacity to hide/show layers smoothly
        if (layer.layerType === "fill") {
          map.setPaintProperty(layer.id, "fill-opacity", layer.visible ? layer.opacity : 0)
        } else if (layer.layerType === "circle") {
          map.setPaintProperty(layer.id, "circle-opacity", layer.visible ? layer.opacity : 0)
          map.setPaintProperty(layer.id, "circle-stroke-opacity", layer.visible ? 1 : 0)
        }
      }
    })
  }, [layers, mapLoaded])

  // Toggle local visibility state
  const toggleLayerVisibility = (layerId: string) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
      )
    )
  }

  // Zoom helpers
  const zoomIn = () => mapRef.current?.zoomIn()
  const zoomOut = () => mapRef.current?.zoomOut()

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-140px)] w-full items-center justify-center rounded-xl border border-border/40 bg-muted/20">
        <div className="flex flex-col items-center gap-4 text-center">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-[calc(100vh-120px)] w-full rounded-xl overflow-hidden border border-border/40 bg-card shadow-inner">
      {/* Map Container Canvas */}
      <div ref={mapContainerRef} className="absolute inset-0 size-full" />

      {/* Top Floating Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 max-w-sm w-full sm:w-[320px]">
        {/* Search Input */}
        <Card className="bg-background/85 border-border/40 shadow-lg dark:backdrop-blur-md">
          <CardContent className="p-2 flex items-center gap-2">
            <Search className="size-4 text-muted-foreground shrink-0 ml-1.5" />
            <input
              type="text"
              placeholder="Search city location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-xs outline-none text-foreground placeholder:text-muted-foreground"
            />
            <Button size="icon" variant="ghost" className="size-7 shrink-0 cursor-pointer" aria-label="Search button">
              <Compass className="size-3.5" />
            </Button>
          </CardContent>
        </Card>

        {/* Layers List Overlay Card */}
        <Card className="bg-background/85 border-border/40 shadow-lg dark:backdrop-blur-md">
          <CardHeader className="p-3 pb-1 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xs font-semibold">Active Map Layers</CardTitle>
              <CardDescription className="text-[10px]">Toggle spatial visibility</CardDescription>
            </div>
            <Layers className="size-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="p-3 pt-1.5 space-y-2">
            {layers.map((layer) => (
              <div
                key={layer.id}
                className="flex items-center justify-between text-xs py-1 hover:bg-muted/10 rounded"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="size-2.5 rounded-full shrink-0 border border-black/10 dark:border-white/10"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span className="truncate font-medium text-foreground">{layer.name}</span>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleLayerVisibility(layer.id)}
                  className="size-6 shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
                  aria-label={`Toggle layer ${layer.name}`}
                >
                  {layer.visible ? (
                    <Eye className="size-3.5 text-primary" />
                  ) : (
                    <EyeOff className="size-3.5" />
                  )}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Zoom Overlay (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-10 flex flex-col gap-1 bg-background/80 border border-border/40 p-1 rounded-lg shadow-lg backdrop-blur-md">
        <Button size="icon" variant="ghost" onClick={zoomIn} className="size-7 cursor-pointer" aria-label="Zoom in">
          <ZoomIn className="size-4" />
        </Button>
        <Button size="icon" variant="ghost" onClick={zoomOut} className="size-7 cursor-pointer" aria-label="Zoom out">
          <ZoomOut className="size-4" />
        </Button>
      </div>

      {/* Feature Inspector Overlay (Right side popup drawer) */}
      {selectedFeature && (
        <div className="absolute right-4 top-4 bottom-4 z-10 w-full max-w-[280px] sm:w-[280px] pointer-events-none">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="h-full bg-background/90 border border-border/40 rounded-xl shadow-2xl p-4 flex flex-col gap-4 pointer-events-auto backdrop-blur-md overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-border/40 pb-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {selectedFeature.type}
              </span>
              <button
                onClick={() => setSelectedFeature(null)}
                className="text-[10px] text-muted-foreground hover:text-foreground font-semibold cursor-pointer"
              >
                Clear
              </button>
            </div>
            
            <div className="flex items-start gap-2.5">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20 shrink-0">
                <MapPin className="size-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-foreground leading-tight">{selectedFeature.name}</h4>
                <p className="text-[10px] text-muted-foreground mt-0.5">Manhattan, NY</p>
              </div>
            </div>

            {/* Custom fields */}
            <div className="space-y-3 mt-2 flex-1">
              {Object.entries(selectedFeature.meta).map(([key, val]) => {
                if (key === "name" || key === "type") return null
                return (
                  <div key={key} className="space-y-1">
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                      {key.replace("_", " ")}
                    </span>
                    <span className="text-xs text-foreground font-medium block">
                      {typeof val === "object" ? JSON.stringify(val) : String(val)}
                    </span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

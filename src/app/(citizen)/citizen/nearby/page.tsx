'use client'

import * as React from "react"
import { MapView } from "@/features/map/map-view"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, AlertCircle, ShieldAlert } from "lucide-react"

export default function NearbyAlertsPage() {
  return (
    <div className="h-[calc(100vh-3.5rem)] lg:h-screen flex flex-col overflow-hidden">
      {/* Mini top bar header */}
      <div className="bg-card border-b border-border/40 p-4 shrink-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
            <MapPin className="size-4 text-primary" />
            Nearby Incidents Explorer
          </h1>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Real-time local safety layers powered by OpenStreetMap & MapLibre.
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded-lg">
            <ShieldAlert className="size-3" />
            1 Critical
          </div>
          <div className="flex items-center gap-1.5 text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-lg">
            <AlertCircle className="size-3" />
            4 Active Warnings
          </div>
        </div>
      </div>

      {/* Main Map View Canvas */}
      <div className="flex-1 min-h-0 relative">
        <MapView />
      </div>
    </div>
  )
}

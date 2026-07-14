'use client'

import { Compass } from "lucide-react"

/**
 * Premium global page transition loader.
 */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        {/* Animated Spin Logo */}
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-xl shadow-primary/20 animate-pulse">
          <Compass className="size-7 animate-spin-slow" />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-bold tracking-tight text-foreground">
            UrbanMind AI
          </h2>
          <p className="text-[11px] text-muted-foreground animate-pulse">
            Assembling spatial datasets...
          </p>
        </div>
      </div>
    </div>
  )
}

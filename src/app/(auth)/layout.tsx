import * as React from "react"
import Link from "next/link"
import { Compass } from "lucide-react"

/**
 * Premium split-screen layout for authentication pages.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      {/* Visual panel (Desktop Only) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-neutral-950 items-center justify-center overflow-hidden border-r border-border/20">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293715_1px,transparent_1px),linear-gradient(to_bottom,#1f293715_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        {/* Radial brand glow overlay */}
        <div className="absolute -top-40 -left-40 size-96 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 size-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        
        {/* Decorative elements */}
        <div className="relative z-10 p-12 text-white flex flex-col justify-between h-full max-w-xl">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-white/90">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-white shadow-lg shadow-primary/30">
              <Compass className="size-4 animate-spin-slow" />
            </div>
            <span className="text-lg font-semibold">UrbanMind AI</span>
          </Link>

          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight leading-tight bg-gradient-to-br from-white to-white/60 bg-clip-text text-transparent">
              Empower your city with advanced spatial intelligence.
            </h1>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Analyze transit accessibility, compute walkability, simulate development changes, and visualize spatial data instantly on an intuitive, interactive canvas.
            </p>
          </div>

          <div className="border-t border-white/10 pt-6 mt-12">
            <p className="text-neutral-400 text-xs italic">
              "UrbanMind has transformed how we model and plan infrastructure projects, reducing spatial analysis time from weeks to seconds."
            </p>
            <p className="text-neutral-300 text-xs font-semibold mt-2">
              — Chief Urban Architect, Metroworks Group
            </p>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-background px-6 py-12 sm:px-12 lg:px-16">
        <div className="w-full max-w-sm flex flex-col gap-6">
          {children}
        </div>
      </div>
    </div>
  )
}

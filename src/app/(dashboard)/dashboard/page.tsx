'use client'

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Compass, Settings as SettingsIcon, Layout, Sliders, Server, ShieldCheck, MapPin } from "lucide-react"
import { Sidebar } from "@/components/shared/sidebar"
import { MapView } from "@/features/map/map-view"
import { AnalyticsView } from "@/features/analytics/analytics-view"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"

export default function DashboardPage() {
  const [currentTab, setTab] = React.useState("map")
  const [userProfile, setUserProfile] = React.useState<any>(null)
  const supabase = createClient()

  // Load user data on mount
  React.useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Fetch public profile details
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single()

        setUserProfile(profile || {
          full_name: user.user_metadata?.full_name || "Analyst User",
          avatar_url: user.user_metadata?.avatar_url || "",
          role: "analyst",
          organization: user.user_metadata?.organization || "Urban Planning"
        })
      } else {
        // Fallback for demo sandbox mode
        setUserProfile({
          full_name: "Urban Analyst",
          role: "lead analyst",
          organization: "UrbanMind City Lab",
          avatar_url: ""
        })
      }
    }
    fetchUser()
  }, [])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar Navigation */}
      <Sidebar currentTab={currentTab} setTab={setTab} userProfile={userProfile} />

      {/* Main Workspace Canvas */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Workspace Top Header */}
        <header className="flex h-14 items-center justify-between border-b border-border/40 bg-card px-6 shrink-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Workspace
            </span>
            <span className="text-muted-foreground/30 text-xs">/</span>
            <span className="text-xs font-bold text-foreground">
              {currentTab === "map" && "Spatial Explorer Canvas"}
              {currentTab === "analytics" && "Urban Metrics Dashboard"}
              {currentTab === "projects" && "City Planning Projects"}
              {currentTab === "settings" && "Platform Configuration"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] bg-primary/10 border border-primary/20 text-primary font-bold px-2 py-0.5 rounded uppercase">
              {userProfile?.organization || "Sandbox Admin"}
            </span>
          </div>
        </header>

        {/* Dynamic Tab Workspace Container */}
        <main className="flex-1 overflow-y-auto p-6 relative bg-background select-text">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="size-full"
            >
              {currentTab === "map" && <MapView />}
              
              {currentTab === "analytics" && <AnalyticsView />}

              {currentTab === "projects" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight">Active Urban Projects</h2>
                    <p className="text-xs text-muted-foreground">Manage and edit your zoning simulation models.</p>
                  </div>
                  
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <Card className="border-border/40 hoverGlow cursor-pointer">
                      <CardHeader className="pb-2">
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-500 font-bold px-1.5 py-0.5 rounded border border-emerald-500/20 uppercase w-fit">
                          active
                        </span>
                        <CardTitle className="text-sm font-bold mt-2">NYC Walkability Assessment</CardTitle>
                        <CardDescription className="text-[11px]">Central Park West infrastructure review</CardDescription>
                      </CardHeader>
                      <CardContent className="text-xs text-muted-foreground mt-2">
                        Includes Walkability score trends, subway access data points, and park boundary fill layers. Updated 2 hours ago.
                      </CardContent>
                    </Card>

                    <Card className="border-border/40 hoverGlow cursor-pointer">
                      <CardHeader className="pb-2">
                        <span className="text-[9px] bg-indigo-500/10 text-indigo-500 font-bold px-1.5 py-0.5 rounded border border-indigo-500/20 uppercase w-fit">
                          draft
                        </span>
                        <CardTitle className="text-sm font-bold mt-2">Downtown Zoning Simulator</CardTitle>
                        <CardDescription className="text-[11px]">Mixed-use building scenario modeling</CardDescription>
                      </CardHeader>
                      <CardContent className="text-xs text-muted-foreground mt-2">
                        Simulation of walking coverage ratio with the introduction of 3 new pedestrian plazas. Updated yesterday.
                      </CardContent>
                    </Card>

                    <Card className="border-dashed border-border/60 bg-transparent flex flex-col items-center justify-center p-6 cursor-pointer hover:bg-muted/10 h-[160px]">
                      <Compass className="size-8 text-muted-foreground/50 mb-2" />
                      <p className="text-xs font-bold text-foreground">Create New Scenario</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Map custom GeoJSON files</p>
                    </Card>
                  </div>
                </div>
              )}

              {currentTab === "settings" && (
                <div className="max-w-2xl space-y-6">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight">Platform Configuration</h2>
                    <p className="text-xs text-muted-foreground">Adjust security credentials, base map styles, and user details.</p>
                  </div>

                  <Card className="border-border/40">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold flex items-center gap-2">
                        <SettingsIcon className="size-4 text-primary" />
                        Analyst Profile Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
                          <Input defaultValue={userProfile?.full_name} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Organization</label>
                          <Input defaultValue={userProfile?.organization} disabled />
                        </div>
                      </div>
                      <Button size="sm" className="cursor-pointer">Save Changes</Button>
                    </CardContent>
                  </Card>

                  <Card className="border-border/40">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold flex items-center gap-2">
                        <Server className="size-4 text-indigo-500" />
                        Supabase Credentials Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between text-xs py-1.5 border-b border-border/20">
                        <span className="text-muted-foreground">Supabase Project Endpoint</span>
                        <span className="font-semibold font-mono text-[11px] text-foreground">{process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mock-project.supabase.co"}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs py-1.5 border-b border-border/20">
                        <span className="text-muted-foreground">Connection Status</span>
                        <span className="inline-flex items-center gap-1 font-bold text-[10px] text-emerald-500 uppercase">
                          <ShieldCheck className="size-3.5" />
                          Ready
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

'use client'

import * as React from "react"
import { supabase } from "@/lib/supabase"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Database, ShieldCheck, AlertCircle, RefreshCw } from "lucide-react"

export default function TestConnectionPage() {
  const [incidentsStatus, setIncidentsStatus] = React.useState<"loading" | "connected" | "error">("loading")
  const [profilesStatus, setProfilesStatus] = React.useState<"loading" | "connected" | "error">("loading")
  const [reportsStatus, setReportsStatus] = React.useState<"loading" | "connected" | "error">("loading")
  
  const [incidentsCount, setIncidentsCount] = React.useState<number | null>(null)
  const [profilesCount, setProfilesCount] = React.useState<number | null>(null)
  const [reportsCount, setReportsCount] = React.useState<number | null>(null)

  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  const runTest = async () => {
    setIncidentsStatus("loading")
    setProfilesStatus("loading")
    setReportsStatus("loading")
    setErrorMessage(null)

    // 1. Test incidents table
    try {
      const { count, error } = await supabase
        .from("incidents")
        .select("*", { count: "exact", head: true })
      
      if (error) throw error
      setIncidentsCount(count)
      setIncidentsStatus("connected")
    } catch (err: any) {
      console.error("Incidents query failed:", err)
      setIncidentsStatus("error")
      setErrorMessage(err.message || "Failed to query incidents table.")
    }

    // 2. Test profiles table
    try {
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
      
      if (error) throw error
      setProfilesCount(count)
      setProfilesStatus("connected")
    } catch (err: any) {
      console.error("Profiles query failed:", err)
      setProfilesStatus("error")
    }

    // 3. Test reports table (fallback query in case user has custom reports table on their remote db)
    try {
      const { count, error } = await supabase
        .from("reports")
        .select("*", { count: "exact", head: true })
      
      if (error) throw error
      setReportsCount(count)
      setReportsStatus("connected")
    } catch (err: any) {
      console.error("Reports query failed:", err)
      setReportsStatus("error")
    }
  }

  React.useEffect(() => {
    runTest()
  }, [])

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 flex items-center justify-center p-6">
      <Card className="max-w-md w-full border-neutral-800 bg-neutral-900/40 backdrop-blur-md">
        <CardHeader className="border-b border-neutral-800 pb-4">
          <CardTitle className="text-sm font-mono tracking-widest text-neutral-400 uppercase flex items-center gap-2">
            <Database className="size-4 text-red-500" />
            Supabase Connection Audit
          </CardTitle>
          <CardDescription className="text-[10px] text-neutral-500 font-mono">
            Verifying queries against your active project credentials.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-4 text-xs font-mono">
          
          {/* Query statuses */}
          <div className="space-y-3">
            <div className="flex justify-between items-center pb-2.5 border-b border-neutral-900">
              <span className="text-neutral-400">TABLE [incidents]:</span>
              <div className="flex items-center gap-2">
                {incidentsStatus === "loading" && <Loader2 className="size-3.5 animate-spin text-neutral-500" />}
                {incidentsStatus === "connected" && (
                  <Badge variant="default" className="bg-emerald-950 text-emerald-400 border-emerald-900">
                    ONLINE ({incidentsCount} rows)
                  </Badge>
                )}
                {incidentsStatus === "error" && (
                  <Badge variant="default" className="bg-red-950 text-red-400 border-red-900">
                    FAILED
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pb-2.5 border-b border-neutral-900">
              <span className="text-neutral-400">TABLE [profiles]:</span>
              <div className="flex items-center gap-2">
                {profilesStatus === "loading" && <Loader2 className="size-3.5 animate-spin text-neutral-500" />}
                {profilesStatus === "connected" && (
                  <Badge variant="default" className="bg-emerald-950 text-emerald-400 border-emerald-900">
                    ONLINE ({profilesCount} rows)
                  </Badge>
                )}
                {profilesStatus === "error" && (
                  <Badge variant="default" className="bg-neutral-800 text-neutral-500 border-neutral-800">
                    UNAVAILABLE
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center pb-1">
              <span className="text-neutral-400">TABLE [reports]:</span>
              <div className="flex items-center gap-2">
                {reportsStatus === "loading" && <Loader2 className="size-3.5 animate-spin text-neutral-500" />}
                {reportsStatus === "connected" && (
                  <Badge variant="default" className="bg-emerald-950 text-emerald-400 border-emerald-900">
                    ONLINE ({reportsCount} rows)
                  </Badge>
                )}
                {reportsStatus === "error" && (
                  <Badge variant="default" className="bg-neutral-800 text-neutral-500 border-neutral-800">
                    UNAVAILABLE
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Connection summary */}
          {incidentsStatus === "connected" ? (
            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-300 flex items-start gap-2.5">
              <ShieldCheck className="size-4 shrink-0 mt-0.5" />
              <p className="text-[10px] leading-relaxed">
                Supabase client connection established. System geoprocessing triggers are ready to stream coordinates.
              </p>
            </div>
          ) : incidentsStatus === "error" ? (
            <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/20 text-red-300 flex items-start gap-2.5">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[10px] font-bold">Query Exception Logs:</p>
                <p className="text-[9px] text-neutral-400 leading-normal">{errorMessage}</p>
              </div>
            </div>
          ) : null}

          {/* Trigger run */}
          <Button 
            onClick={runTest}
            className="w-full bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-white font-semibold cursor-pointer h-9 text-[10px] uppercase font-mono tracking-widest mt-2"
          >
            <RefreshCw className="size-3 mr-1.5" />
            Re-run Diagnostic Audit
          </Button>

        </CardContent>
      </Card>
    </div>
  )
}

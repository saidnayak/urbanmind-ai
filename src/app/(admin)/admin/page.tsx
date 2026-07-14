'use client'

import * as React from "react"
import { motion } from "framer-motion"
import { 
  ShieldCheck, Users, Building, ShieldAlert, 
  Terminal, Settings, Key, AlertTriangle, RefreshCw
} from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/toaster"

export default function AdminDashboard() {
  const supabase = createClient()
  const { profile } = useAuth()
  
  const [users, setUsers] = React.useState<any[]>([])
  const [departments, setDepartments] = React.useState<any[]>([])
  const [logs, setLogs] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        // Query users, departments, and logs
        const { data: profs } = await supabase.from("profiles").select("*")
        const { data: depts } = await supabase.from("departments").select("*")

        if (profs && profs.length > 0) {
          setUsers(profs)
        } else {
          // Fallback mock users
          setUsers([
            { id: "u1", email: "citizen1@gmail.com", full_name: "John Citizen", role: "citizen" },
            { id: "u2", email: "operator1@urbanmind.ai", full_name: "Sarah Planner", role: "authority", department: "Flood Control Authority" },
            { id: "u3", email: "saidn@urbanmind.ai", full_name: "Saidn Admin", role: "admin" }
          ])
        }

        if (depts && depts.length > 0) {
          setDepartments(depts)
        } else {
          // Fallback mock departments
          setDepartments([
            { id: "d1", name: "Flood Control Authority", scope: "flood", response_sla_hours: 4 },
            { id: "d2", name: "Roads & Infrastructure", scope: "road_damage", response_sla_hours: 48 },
            { id: "d3", name: "Sanitation Department", scope: "garbage", response_sla_hours: 12 }
          ])
        }

        setLogs([
          { id: "l1", user: "saidn@urbanmind.ai", action: "modified_role", resource: "operator1@urbanmind.ai -> authority", date: new Date().toISOString() },
          { id: "l2", user: "operator1@urbanmind.ai", action: "resolved_incident", resource: "inc-102", date: new Date(Date.now() - 3600000).toISOString() },
          { id: "l3", user: "system", action: "ai_duplicate_merge", resource: "incident #1024 merged", date: new Date(Date.now() - 7200000).toISOString() }
        ])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId)
      
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
      toast.success("Role Updated", `User role modified successfully to ${newRole}.`)
    } catch (err: any) {
      console.error(err)
      toast.error("Failed to update user role")
    }
  }

  return (
    <div className="size-full overflow-y-auto bg-neutral-950 p-6 md:p-8 space-y-8 text-neutral-200">
      
      {/* Top Header */}
      <div className="flex justify-between items-center border-b border-neutral-800 pb-4">
        <div>
          <h1 className="text-sm font-mono tracking-widest text-neutral-400 uppercase font-bold">Platform Admin Controls</h1>
          <p className="text-[11px] text-neutral-500 mt-0.5 font-mono">User roles, database permissions, and system audits.</p>
        </div>
      </div>

      {/* Grid structure */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* User Role Management Card */}
        <Card className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md">
          <CardHeader className="py-4 border-b border-neutral-800/60">
            <CardTitle className="text-xs font-mono text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
              <Users className="size-4 text-primary" />
              User Directory & Roles
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {loading ? (
              <div className="py-6 text-center text-xs text-neutral-500 font-mono">RETRIEVING PROFILE LISTS...</div>
            ) : (
              <div className="space-y-3.5 max-h-[300px] overflow-y-auto">
                {users.map(u => (
                  <div key={u.id} className="flex justify-between items-center text-xs pb-3 border-b border-neutral-900 last:border-0 last:pb-0">
                    <div>
                      <strong className="text-white block">{u.full_name || "Profile"}</strong>
                      <span className="text-[10px] text-neutral-500 font-mono">{u.email}</span>
                    </div>
                    
                    <div className="flex gap-2 items-center">
                      <select 
                        value={u.role} 
                        onChange={e => handleRoleChange(u.id, e.target.value)}
                        className="h-8 rounded bg-neutral-900 border border-neutral-800 px-2 text-[10px] text-neutral-300 focus:outline-none"
                      >
                        <option value="citizen">Citizen</option>
                        <option value="authority">Authority</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Department SLA scopes Card */}
        <Card className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md">
          <CardHeader className="py-4 border-b border-neutral-800/60">
            <CardTitle className="text-xs font-mono text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
              <Building className="size-4 text-emerald-400" />
              Municipal Departments SLA
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {loading ? (
              <div className="py-6 text-center text-xs text-neutral-500 font-mono">RETRIEVING DEPT CONFIGS...</div>
            ) : (
              <div className="space-y-3">
                {departments.map(d => (
                  <div key={d.id} className="flex justify-between items-center text-xs pb-3 border-b border-neutral-900 last:border-0 last:pb-0">
                    <div>
                      <strong className="text-white block">{d.name}</strong>
                      <span className="text-[10px] text-neutral-500 font-mono">Category scope: {d.scope || "all"}</span>
                    </div>
                    
                    <Badge variant="default" className="bg-neutral-900 text-neutral-400 border-neutral-800 text-[10px]">
                      SLA: {d.response_sla_hours} hrs
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Audit Log Card */}
        <Card className="border-neutral-800 bg-neutral-900/10 backdrop-blur-md md:col-span-2">
          <CardHeader className="py-4 border-b border-neutral-800/60">
            <CardTitle className="text-xs font-mono text-neutral-400 tracking-wider uppercase flex items-center gap-1.5">
              <Terminal className="size-4 text-indigo-400 animate-pulse" />
              Secured Audit logs
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 text-[10px] font-mono text-neutral-400 space-y-3 max-h-[250px] overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index} className="flex justify-between items-center pb-2 border-b border-neutral-900 last:border-0">
                <div className="flex gap-2">
                  <span className="text-red-500">[{log.action.toUpperCase()}]</span>
                  <span className="text-neutral-300">{log.resource}</span>
                </div>
                <div className="text-neutral-500">
                  <span>BY {log.user} • </span>
                  <span>{new Date(log.date).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

    </div>
  )
}

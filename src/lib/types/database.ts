// UrbanMind AI — Database TypeScript Types
// Auto-generated shape matching 001_schema.sql

export type UserRole = 'citizen' | 'authority' | 'admin'
export type IncidentCategory = 'flood' | 'fire' | 'garbage' | 'road_damage' | 'water_leakage' | 'streetlight' | 'other'
export type IncidentStatus = 'pending' | 'assigned' | 'in_progress' | 'resolved' | 'rejected'
export type IncidentSeverity = 'critical' | 'high' | 'medium' | 'low'
export type NotificationType = 'status_update' | 'nearby_alert' | 'system' | 'assignment'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  department: string | null
  phone: string | null
  bio: string | null
  location_lat: number | null
  location_lng: number | null
  notification_preferences: {
    email: boolean
    push: boolean
    nearby_alerts: boolean
  }
  theme: string
  language: string
  created_at: string
  updated_at: string
}

export interface Department {
  id: string
  name: string
  category_scope: IncidentCategory[]
  head_id: string | null
  response_sla_hours: number
  contact_email: string | null
  created_at: string
}

export interface AIAnalysis {
  category: IncidentCategory
  confidence: number
  severity: IncidentSeverity
  explanation: string
  suggestedAction: string
  labels?: string[]
}

export interface AIResourcePlan {
  workers: number
  vehicles: string[]
  equipment: string[]
  estimatedResponse: string
  estimatedResolution: string
  reasoning: string
}

export interface AIPrediction {
  spreadTimeline: Array<{ hour: number; affectedArea: number; description: string }>
  confidence: number
  riskLevel: IncidentSeverity
  recommendedEvacuationRadius: number
}

export interface Incident {
  id: string
  title: string
  description: string | null
  category: IncidentCategory
  status: IncidentStatus
  severity: IncidentSeverity
  severity_score: number
  address: string | null
  location_lat: number | null
  location_lng: number | null
  images: string[]
  video_url: string | null
  reporter_id: string | null
  assigned_to: string | null
  department_id: string | null
  ai_analysis: AIAnalysis | null
  ai_severity_explanation: string | null
  ai_prediction: AIPrediction | null
  ai_resource_plan: AIResourcePlan | null
  duplicate_group_id: string | null
  is_primary_in_group: boolean
  merged_count: number
  resolved_at: string | null
  created_at: string
  updated_at: string
  // Joined fields
  reporter?: Profile
  department?: Department
  assignee?: Profile
}

export interface IncidentActivity {
  id: string
  incident_id: string
  user_id: string | null
  action: string
  notes: string | null
  metadata: Record<string, unknown> | null
  created_at: string
  user?: Profile
}

export interface Notification {
  id: string
  user_id: string
  title: string
  body: string | null
  type: NotificationType
  read: boolean
  incident_id: string | null
  action_url: string | null
  created_at: string
  incident?: Incident
}

export interface AuditLog {
  id: string
  user_id: string | null
  action: string
  resource: string
  resource_id: string | null
  metadata: Record<string, unknown> | null
  ip_address: string | null
  created_at: string
  user?: Profile
}

// Supabase Database shape for typed client
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at' | 'updated_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>
      }
      incidents: {
        Row: Incident
        Insert: Omit<Incident, 'id' | 'created_at' | 'updated_at' | 'reporter' | 'department' | 'assignee'>
        Update: Partial<Omit<Incident, 'id' | 'created_at' | 'reporter' | 'department' | 'assignee'>>
      }
      departments: {
        Row: Department
        Insert: Omit<Department, 'id' | 'created_at'>
        Update: Partial<Omit<Department, 'id' | 'created_at'>>
      }
      notifications: {
        Row: Notification
        Insert: Omit<Notification, 'id' | 'created_at' | 'incident'>
        Update: Partial<Pick<Notification, 'read'>>
      }
      incident_activity: {
        Row: IncidentActivity
        Insert: Omit<IncidentActivity, 'id' | 'created_at' | 'user'>
        Update: never
      }
      audit_logs: {
        Row: AuditLog
        Insert: Omit<AuditLog, 'id' | 'created_at' | 'user'>
        Update: never
      }
    }
  }
}

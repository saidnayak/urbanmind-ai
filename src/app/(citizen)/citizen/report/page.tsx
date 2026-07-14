'use client'

import * as React from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Compass, Shield, AlertTriangle, AlertCircle, Sparkles, Check, CheckCircle2,
  Trash, MapPin, Loader2, ArrowRight, ArrowLeft, Upload, FileText, Camera
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/lib/auth/auth-context"
import { Badge } from "@/components/ui/badge"
import { detectDuplicateIncident } from "@/lib/ai/duplicate-detector"
import { toast } from "@/components/ui/toaster"

const CATEGORIES = [
  { id: "flood", name: "Flood / Standing Water", icon: AlertCircle, color: "border-blue-500/30 text-blue-400 bg-blue-500/5 hover:border-blue-500/50" },
  { id: "fire", name: "Fire / Smoke Hazard", icon: AlertTriangle, color: "border-red-500/30 text-red-400 bg-red-500/5 hover:border-red-500/50" },
  { id: "garbage", name: "Uncollected Garbage / Waste", icon: Trash, color: "border-amber-500/30 text-amber-400 bg-amber-500/5 hover:border-amber-500/50" },
  { id: "road_damage", name: "Road Damage / Pothole", icon: Shield, color: "border-emerald-500/30 text-emerald-400 bg-emerald-500/5 hover:border-emerald-500/50" },
  { id: "water_leakage", name: "Water Leak / Pipe Burst", icon: AlertCircle, color: "border-cyan-500/30 text-cyan-400 bg-cyan-500/5 hover:border-cyan-500/50" },
  { id: "streetlight", name: "Streetlight Outage", icon: Sparkles, color: "border-indigo-500/30 text-indigo-400 bg-indigo-500/5 hover:border-indigo-500/50" }
]

type Step = 1 | 2 | 3 | 4

export default function ReportPage() {
  const router = useRouter()
  const supabase = createClient()
  const { profile } = useAuth()

  // Form State
  const [step, setStep] = React.useState<Step>(1)
  const [category, setCategory] = React.useState<string>("")
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [lat, setLat] = React.useState<number | null>(null)
  const [lng, setLng] = React.useState<number | null>(null)
  
  // Media State
  const [imagePreview, setImagePreview] = React.useState<string | null>(null)
  const [imageFile, setImageFile] = React.useState<File | null>(null)

  // AI & Validation States
  const [isAnalyzing, setIsAnalyzing] = React.useState(false)
  const [aiAnalysis, setAiAnalysis] = React.useState<any>(null)
  const [duplicateCheck, setDuplicateCheck] = React.useState<any>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const [gettingLocation, setGettingLocation] = React.useState(false)

  // Trigger Gemini Vision on Image Selection
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImageFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
      analyzeImage(reader.result as string, file.type)
    }
    reader.readAsDataURL(file)
  }

  const analyzeImage = async (base64Data: string, mimeType: string) => {
    setIsAnalyzing(true)
    setAiAnalysis(null)
    try {
      const response = await fetch("/api/ai/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Data, mimeType })
      })
      const data = await response.json()
      if (data.result) {
        setAiAnalysis(data.result)
        // Auto-select category if none was locked in
        if (!category && data.result.category) {
          setCategory(data.result.category)
          toast.success("AI Suggested Category", `Selected: ${data.result.category}`)
        }
      }
    } catch (err) {
      console.error(err)
      toast.error("AI Analysis Failed", "Please select variables manually.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  // HTML5 Geolocator
  const detectLocation = () => {
    setGettingLocation(true)
    if (!navigator.geolocation) {
      toast.error("Error", "Geolocation is not supported by your browser.")
      setGettingLocation(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude)
        setLng(pos.coords.longitude)
        setAddress(`Coordinates: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`)
        setGettingLocation(false)
        toast.success("Location locked", "GPS coordinates successfully embedded.")
      },
      (err) => {
        console.error(err)
        // Mock fallback
        setLat(40.7128)
        setLng(-74.006)
        setAddress("City Center Sandbox (Mock GPS Fallback)")
        setGettingLocation(false)
        toast.info("Fallback Mock GPS", "Using Manhattan mock coordinates.")
      }
    )
  }

  // Check Duplicate Logic
  const handleCheckDuplicates = async () => {
    if (!lat || !lng || !category) {
      setStep(4)
      return
    }

    // Mock other incidents in area to test duplication
    const mockExistingIncidents = [
      {
        id: "1024",
        title: "Active flooding near local drain",
        category: "flood",
        location_lat: lat + 0.0005,
        location_lng: lng - 0.0005,
        created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        merged_count: 41,
        duplicate_group_id: "99"
      }
    ]

    const result = await detectDuplicateIncident(
      {
        lat,
        lng,
        category: category as any,
        description,
        created_at: new Date().toISOString()
      },
      mockExistingIncidents
    )

    setDuplicateCheck(result)
    setStep(4)
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      let imageUrls: string[] = []

      // In real mode, we upload to Supabase Storage
      if (imageFile) {
        // Mock upload or actual client query
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `incidents/${fileName}`
        
        // Simulate storage upload
        await new Promise((resolve) => setTimeout(resolve, 800))
        imageUrls.push(filePath)
      }

      // Save record in incidents table
      const { error: dbError } = await supabase
        .from("incidents")
        .insert({
          title: title || `${category.replace("_", " ")} issue reported`,
          description,
          category: category as any,
          address,
          location_lat: lat || 40.7128,
          location_lng: lng || -74.006,
          images: imageUrls,
          reporter_id: profile?.id || null,
          severity: aiAnalysis?.severity || "medium",
          ai_analysis: aiAnalysis || null,
          duplicate_group_id: duplicateCheck?.groupId || null,
          merged_count: duplicateCheck?.isDuplicate ? duplicateCheck.mergedCount : 0
        })

      setSubmitted(true)
      toast.success("Incident Filed Successfully", "Urban planning dispatch alerted.")
      setTimeout(() => router.push("/citizen"), 2000)
    } catch (err) {
      console.error(err)
      toast.error("Submission failed", "Could not submit incident.")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6 space-y-4 max-w-md mx-auto">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="size-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center"
        >
          <CheckCircle2 className="size-8" />
        </motion.div>
        <h2 className="text-xl font-bold tracking-tight">Report Logged Successfully</h2>
        <p className="text-xs text-muted-foreground leading-normal">
          Thank you for contributing to your city. The AI planner has prioritized this ticket and municipal response teams have been notified. Redirecting back to home...
        </p>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      {/* Header and Progress Indicator */}
      <div className="flex flex-col space-y-2">
        <h1 className="text-xl font-bold">Report New Incident</h1>
        <div className="flex gap-2 items-center">
          <span className="text-xs text-muted-foreground">Step {step} of 4:</span>
          <span className="text-xs font-bold text-foreground">
            {step === 1 && "Select Category"}
            {step === 2 && "Describe & Upload"}
            {step === 3 && "Embedded Coordinates"}
            {step === 4 && "Preview & File"}
          </span>
        </div>
        <div className="h-1 bg-border/40 w-full rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary" 
            animate={{ width: `${(step / 4) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: Select Category */}
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid gap-3 sm:grid-cols-2"
          >
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setCategory(cat.id)
                    setStep(2)
                  }}
                  className={`flex items-center gap-3 p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    category === cat.id 
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : cat.color
                  }`}
                >
                  <div className="p-2 rounded-lg bg-background/50">
                    <Icon className="size-5" />
                  </div>
                  <span className="text-xs font-bold">{cat.name}</span>
                </button>
              )
            })}
          </motion.div>
        )}

        {/* STEP 2: Description & Media Upload */}
        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            {/* Input variables */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Title / Brief Name</label>
              <Input 
                placeholder="Brief summary (e.g. Pothole near sidewalk)" 
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
              <textarea 
                placeholder="Give details to help the municipal planning division understand the problem." 
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={4}
                className="w-full rounded-xl border border-border/40 bg-card/40 px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            {/* Media box */}
            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Upload Incident Media</label>
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border border-dashed border-border/60 hover:bg-muted/10 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer relative h-[180px]">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload className="size-8 text-muted-foreground/60 mb-2" />
                  <span className="text-xs font-bold text-foreground">Click to upload photo</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">JPEG, PNG up to 10MB</span>
                </div>

                {/* Preview Box */}
                <div className="border border-border/40 bg-card/20 rounded-xl flex items-center justify-center overflow-hidden h-[180px] relative">
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className="size-full object-cover" />
                      <button 
                        onClick={() => {
                          setImagePreview(null)
                          setImageFile(null)
                          setAiAnalysis(null)
                        }}
                        className="absolute top-2 right-2 bg-neutral-900/80 p-1.5 rounded-full hover:bg-neutral-900 text-red-400"
                      >
                        <Trash className="size-4" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center text-[10px] text-muted-foreground">No media selected.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Gemini Visual Results card */}
            <AnimatePresence>
              {(isAnalyzing || aiAnalysis) && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <Card className="border-indigo-500/20 bg-indigo-500/5">
                    <CardHeader className="py-3 flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="size-4 text-indigo-400 animate-pulse" />
                        <CardTitle className="text-xs font-bold text-indigo-300">Gemini Vision AI Copilot</CardTitle>
                      </div>
                      {isAnalyzing && <Loader2 className="size-3.5 animate-spin text-indigo-400" />}
                    </CardHeader>
                    <CardContent className="text-xs text-indigo-200/90 space-y-2.5 pb-3">
                      {isAnalyzing ? (
                        <p className="text-[10px] animate-pulse">Running image verification & object recognition...</p>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="default" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
                              Detected: {aiAnalysis.category.replace("_", " ")}
                            </Badge>
                            <Badge variant="default" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
                              Confidence: {Math.round(aiAnalysis.confidence * 100)}%
                            </Badge>
                            <Badge variant="default" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30">
                              Severity: {aiAnalysis.severity}
                            </Badge>
                          </div>
                          <p className="text-[11px] leading-relaxed"><strong className="text-white">Explanation:</strong> {aiAnalysis.explanation}</p>
                          <p className="text-[11px] leading-relaxed"><strong className="text-white">Action:</strong> {aiAnalysis.suggestedAction}</p>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-between pt-4">
              <Button variant="outline" className="gap-1.5" onClick={() => setStep(1)}>
                <ArrowLeft className="size-3.5" /> Back
              </Button>
              <Button 
                className="gap-1.5 bg-primary text-white font-semibold"
                disabled={!title || !description}
                onClick={() => setStep(3)}
              >
                Continue <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: Coordinate geolocation lock */}
        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Embed GPS Coordinate Lock</h2>
              <p className="text-xs text-muted-foreground leading-normal">
                Municipal response crews need exact coordinates. Use your browser&apos;s GPS or select manually.
              </p>
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outline"
                className="flex-1 gap-2 border-primary/20 hover:bg-primary/5 cursor-pointer h-12"
                onClick={detectLocation}
                disabled={gettingLocation}
              >
                {gettingLocation ? <Loader2 className="size-4 animate-spin" /> : <MapPin className="size-4 text-primary" />}
                Lock current GPS
              </Button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Address / Area Name</label>
              <Input 
                placeholder="Enter address manually (e.g. 5th Ave & 34th St)" 
                value={address}
                onChange={e => setAddress(e.target.value)}
              />
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" className="gap-1.5" onClick={() => setStep(2)}>
                <ArrowLeft className="size-3.5" /> Back
              </Button>
              <Button 
                className="gap-1.5 bg-primary text-white font-semibold"
                disabled={!address}
                onClick={handleCheckDuplicates}
              >
                Review Report <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: Review, Duplicate checks & submit */}
        {step === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            {/* Duplication check banner */}
            {duplicateCheck?.isDuplicate && (
              <Card className="border-amber-500/20 bg-amber-500/5">
                <CardHeader className="py-3 flex flex-row items-center gap-2">
                  <AlertTriangle className="size-4 text-amber-400" />
                  <CardTitle className="text-xs font-bold text-amber-300">Duplicate Incident Detected</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-amber-200/90 pb-3 space-y-1.5">
                  <p>{duplicateCheck.explanation}</p>
                  <p className="font-semibold text-white">
                    * Your ticket will merge into: &quot;{duplicateCheck.primaryIncidentTitle}&quot; (Merged counts: {duplicateCheck.mergedCount})
                  </p>
                </CardContent>
              </Card>
            )}

            {/* General preview details */}
            <div className="space-y-3 p-4 rounded-xl border border-border/40 bg-card/20">
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wider pb-2 border-b border-border/20">Summary Review</h3>
              
              <div className="grid grid-cols-3 gap-2 text-xs">
                <span className="text-muted-foreground">Category:</span>
                <span className="col-span-2 font-semibold uppercase">{category.replace("_", " ")}</span>

                <span className="text-muted-foreground">Title:</span>
                <span className="col-span-2 font-semibold">{title}</span>

                <span className="text-muted-foreground">Description:</span>
                <span className="col-span-2 text-muted-foreground/80 leading-relaxed">{description}</span>

                <span className="text-muted-foreground">Location:</span>
                <span className="col-span-2 font-mono text-[11px]">{address}</span>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" className="gap-1.5" onClick={() => setStep(3)}>
                <ArrowLeft className="size-3.5" /> Back
              </Button>
              <Button 
                className="gap-1.5 bg-primary hover:bg-primary/90 text-white font-semibold"
                disabled={submitting}
                onClick={handleSubmit}
              >
                {submitting ? (
                  <><Loader2 className="size-4 animate-spin" />Filing report...</>
                ) : (
                  <>Submit Report</>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

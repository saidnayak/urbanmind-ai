'use client'

import * as React from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  Compass,
  Map,
  BarChart2,
  Lock,
  Cpu,
  Layers,
  ArrowRight,
  ChevronRight,
  CheckCircle,
  HelpCircle,
  Activity,
  Trees,
  Wind,
  Terminal,
  Zap,
  RefreshCw,
  Globe,
  Database,
  ArrowUpRight,
  Mail,
  User,
  Building,
  Check,
  Plus,
  MapPin
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Header } from "@/components/shared/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

// Predefined ease variable to satisfy TypeScript
const smoothEase = [0.16, 1, 0.3, 1] as any

// FAQS data list
const faqs = [
  {
    q: "How does the AI compute Walkability and Transit accessibility scores?",
    a: "Our models ingest OpenStreetMap road network geometries, building footprints, and point-of-interest layers. We run multi-destination routing calculations (isochrones) at the edge to score pedestrian connectivity and transit hub access in under 200ms."
  },
  {
    q: "Can we upload our own shapefiles or GeoJSON datasets?",
    a: "Yes. The platform supports uploading industry-standard GeoJSON, Shapefile (SHP), and KML formats. Uploaded geometries are instantly converted into optimized vector tiles for interactive analysis."
  },
  {
    q: "Does UrbanMind support real-time data sync with local GIS servers?",
    a: "Absolutely. Our professional tier enables secure REST integrations and database webhooks with local PostgreSQL/PostGIS database clusters, keeping zoning changes synced instantly."
  },
  {
    q: "What AI models are running behind the scenario simulations?",
    a: "We utilize specialized graph neural networks (GNNs) trained on regional transit networks and environmental indices. The engine simulates grid modifications, routing effects, and environmental offsets dynamically."
  }
]

export default function Home() {
  const [cookieSession, setCookieSession] = React.useState<boolean>(false)
  const [activeFaq, setActiveFaq] = React.useState<number | null>(null)
  
  // Interactive Zoning Sandbox States
  const [sandboxOptions, setSandboxOptions] = React.useState({
    subway: false,
    pedestrian: false,
    greenery: false,
    highrise: false
  })

  // Simulated metrics based on active options
  const [metrics, setMetrics] = React.useState({
    walkability: 74,
    ecoHealth: 65,
    transitAccess: 78
  })

  // AI Agent States
  const [activeAgent, setActiveAgent] = React.useState<"transit" | "zoning" | "eco">("transit")
  const [agentLogs, setAgentLogs] = React.useState<string[]>([])
  
  // Contact Form States
  const [emailSubmitted, setEmailSubmitted] = React.useState(false)
  const [formLoading, setFormLoading] = React.useState(false)
  const [formData, setFormData] = React.useState({ name: "", email: "", org: "", message: "" })

  React.useEffect(() => {
    setCookieSession(document.cookie.includes("sb-access-token"))
  }, [])

  // Recalculate metrics on sandbox option changes
  React.useEffect(() => {
    let walk = 74
    let eco = 65
    let trans = 78

    if (sandboxOptions.subway) {
      trans += 14
      walk += 5
      eco -= 2
    }
    if (sandboxOptions.pedestrian) {
      walk += 16
      eco += 12
      trans -= 3
    }
    if (sandboxOptions.greenery) {
      eco += 18
      walk += 4
      trans += 1
    }
    if (sandboxOptions.highrise) {
      trans -= 6
      walk -= 8
      eco -= 10
    }

    // Keep metrics in bounds
    setMetrics({
      walkability: Math.min(100, Math.max(0, walk)),
      ecoHealth: Math.min(100, Math.max(0, eco)),
      transitAccess: Math.min(100, Math.max(0, trans))
    })
  }, [sandboxOptions])

  // Simulate Agent terminal logs changing
  React.useEffect(() => {
    const logs = {
      transit: [
        "TransitAgent initialized at edge.",
        "Ingesting metro timetable datasets...",
        "Simulating pedestrian accessibility isochrones (15-min intervals).",
        "Found accessibility bottlenecks in Northeast transit district.",
        "Generating optimized bus shuttle loop recommendation...",
        "Model optimized. Latency score updated +14%."
      ],
      zoning: [
        "ZoningAgent scanning parcel boundaries...",
        "Applying housing density constraints (District-C4).",
        "Modeling mixed-use floor area ratio (FAR = 6.2).",
        "Calculating spatial shadow impacts on pedestrian plazas.",
        "Housing capacity increased +420 units within constraints.",
        "Compliance checks: Passed."
      ],
      eco: [
        "EcoAgent computing land surface temperature map...",
        "Scanning canopy greenness index (NDVI).",
        "Simulating park wind tunnel ventilation patterns.",
        "Mitigating heat island hotspots in Central Sector.",
        "Recommending bioswale grid placement along main corridors.",
        "Estimated air quality improvement: +18 AQI."
      ]
    }
    
    setAgentLogs([])
    let timer: NodeJS.Timeout
    let currentLogs: string[] = []
    
    logs[activeAgent].forEach((log, index) => {
      timer = setTimeout(() => {
        currentLogs = [...currentLogs, log]
        setAgentLogs([...currentLogs])
      }, (index + 1) * 350)
    })

    return () => clearTimeout(timer)
  }, [activeAgent])

  const toggleSandbox = (option: "subway" | "pedestrian" | "greenery" | "highrise") => {
    setSandboxOptions(prev => ({ ...prev, [option]: !prev[option] }))
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setFormLoading(false)
    setEmailSubmitted(true)
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary selection:text-primary-foreground">
      <Header userSession={cookieSession} />

      <main className="flex-1">
        
        {/* 1. ANIMATED HERO SECTION */}
        <section className="relative pt-24 pb-20 md:pt-36 md:pb-32 border-b border-border/40 overflow-hidden">
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
          
          {/* Cosmic glowing blobs */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[450px] rounded-full bg-primary/10 blur-[130px] pointer-events-none" />
          <div className="absolute top-1/3 left-1/4 size-80 rounded-full bg-indigo-500/5 blur-[110px] pointer-events-none" />
          <div className="absolute top-1/2 right-1/4 size-96 rounded-full bg-violet-600/5 blur-[120px] pointer-events-none" />

          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: smoothEase }}
              className="space-y-8"
            >
              {/* Badge */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold text-primary backdrop-blur-md"
              >
                <Zap className="size-3.5 fill-primary" />
                <span>UrbanMind Platform 2.0 Sandbox</span>
                <ChevronRight className="size-3" />
              </motion.div>

              {/* Title */}
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-4xl sm:text-7xl font-extrabold tracking-tight leading-none bg-gradient-to-br from-foreground to-foreground/50 bg-clip-text text-transparent"
              >
                Model urban systems <br className="hidden sm:inline" />
                with spatial AI agents.
              </motion.h1>

              {/* Description */}
              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="mx-auto max-w-2xl text-muted-foreground text-sm sm:text-base leading-relaxed"
              >
                Compute district walkability, simulate zoning overrides, and optimize transit networks in real time on a collaborative vector canvas.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="flex flex-wrap items-center justify-center gap-4 pt-2"
              >
                <Link href={cookieSession ? "/dashboard" : "/signup"}>
                  <Button size="lg" className="cursor-pointer gap-2 shadow-lg shadow-primary/20 group/btn">
                    Get Started Free
                    <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
                  </Button>
                </Link>
                <Link href="#demo">
                  <Button size="lg" variant="outline" className="cursor-pointer">
                    Try Interactive Demo
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* 2. CORE FEATURES SECTION */}
        <section id="features" className="py-20 md:py-28 bg-muted/20 border-b border-border/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center mb-16 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Designed for architects, planning studios, and smart cities.
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Unlock GIS computation workflows via intuitive dashboards.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: Map, title: "Interactive OSM Vector Canvas", desc: "Render high-performance OpenStreetMap vector data layers. Toggle layers smoothly using interactive checkboxes.", color: "text-primary bg-primary/10 border-primary/20" },
                { icon: BarChart2, title: "Metric Visualization", desc: "Ingest and graph pedestrian flows, walkability indices, and accessibility metrics using high-fidelity charts.", color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20" },
                { icon: Layers, title: "Dynamic GeoJSON Styling", desc: "Upload and format transit zones, parks boundaries, or residential plots using opacity, color, and size controls.", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
                { icon: Cpu, title: "Edge Scenario Simulation", desc: "Calculate isochrone polygons and score changes on infrastructure edits locally in the browser in under 200ms.", color: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
                { icon: Lock, title: "Identity Integrations", desc: "Production-ready cookie auth handling, public profiles, and schema row protection layers via Supabase.", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
                { icon: Compass, title: "Turbopack Build Ready", desc: "Next.js App Router structures fully optimized for downstream proxy configurations and Vercel edge deployment.", color: "text-teal-500 bg-teal-500/10 border-teal-500/20" }
              ].map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <Card className="border-border/40 hoverGlow h-full flex flex-col justify-between">
                    <CardContent className="p-6 space-y-4">
                      <div className={`flex size-10 items-center justify-center rounded-xl border ${feature.color}`}>
                        <feature.icon className="size-5" />
                      </div>
                      <h3 className="text-sm font-bold text-foreground">{feature.title}</h3>
                      <p className="text-muted-foreground text-xs leading-relaxed">{feature.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. DIGITAL TWIN VISUALIZATION SECTION */}
        <section className="py-20 md:py-28 border-b border-border/40 relative overflow-hidden bg-neutral-950 text-white">
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#37415115_1px,transparent_1px),linear-gradient(to_bottom,#37415115_1px,transparent_1px)] bg-[size:3rem_3rem]" />
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              
              <div className="space-y-6">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase text-primary tracking-wider">
                  Twin Modeling Engine
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  High-fidelity digital twin scanning canvas.
                </h2>
                <p className="text-neutral-400 text-sm leading-relaxed">
                  Map district layers onto an interactive mesh to inspect infrastructure connectivity, local transit reach, thermal emissions, and carbon levels dynamically.
                </p>
                <div className="space-y-3.5">
                  {[
                    "3D isometric scan visualization grid meshes",
                    "Dynamic route packet transmission path testing",
                    "Zoning overlays linking directly with OSM geo-nodes"
                  ].map((benefit) => (
                    <div key={benefit} className="flex items-center gap-2 text-xs">
                      <Check className="size-4 text-primary shrink-0" />
                      <span className="text-neutral-300 font-medium">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Twin SVG Graphic Mockup */}
              <div className="relative flex justify-center items-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: smoothEase }}
                  className="w-full max-w-[480px] aspect-square rounded-2xl border border-white/10 bg-neutral-900/60 backdrop-blur-md p-6 relative flex flex-col justify-between overflow-hidden"
                >
                  {/* Grid Graphic */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                    <svg width="340" height="240" viewBox="0 0 340 240" className="w-5/6 h-5/6">
                      {/* Grid Lines */}
                      <path d="M 20,120 L 170,30 L 320,120 L 170,210 Z" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" />
                      <path d="M 70,120 L 170,60 L 270,120 L 170,180 Z" fill="none" stroke="var(--color-primary)" strokeWidth="1" strokeDasharray="3 3" />
                      <line x1="20" y1="120" x2="320" y2="120" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                      <line x1="170" y1="30" x2="170" y2="210" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                      
                      {/* Glowing scan points */}
                      <circle cx="170" cy="120" r="6" fill="#3B82F6" className="animate-ping" />
                      <circle cx="170" cy="120" r="3" fill="#3B82F6" />
                      
                      <circle cx="70" cy="120" r="3" fill="#10B981" />
                      <circle cx="270" cy="120" r="3" fill="#10B981" />
                      <circle cx="170" cy="60" r="3" fill="#6366f1" />
                      <circle cx="170" cy="180" r="3" fill="#6366f1" />

                      {/* Moving path packet */}
                      <motion.circle
                        cx="70"
                        cy="120"
                        r="4"
                        fill="#EC4899"
                        animate={{
                          cx: [70, 170, 270, 170, 70],
                          cy: [120, 60, 120, 180, 120]
                        }}
                        transition={{
                          duration: 5,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                      />
                    </svg>
                  </div>

                  {/* Visual Laser Line Sweep Overlay */}
                  <motion.div
                    className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent pointer-events-none"
                    animate={{
                      top: ["5%", "95%", "5%"]
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />

                  {/* UI Overlay Labels */}
                  <div className="flex justify-between items-start z-10 w-full">
                    <span className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">
                      isometric twin grid // s-4
                    </span>
                    <span className="text-[9px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase animate-pulse">
                      active sync
                    </span>
                  </div>

                  <div className="flex justify-between items-end z-10 w-full pt-44">
                    <div className="space-y-1">
                      <p className="text-[10px] text-neutral-400 font-mono">MAP CENTER LAT/LNG</p>
                      <p className="text-xs font-bold font-mono">40.760, -73.980</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[10px] text-neutral-400 font-mono">RENDER LAYERS</p>
                      <p className="text-xs font-bold text-indigo-400 font-mono">Fill, Line, Circle</p>
                    </div>
                  </div>

                </motion.div>
              </div>

            </div>
          </div>
        </section>

        {/* 4. AI AGENTS SECTION */}
        <section className="py-20 md:py-28 border-b border-border/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              
              {/* Terminal Logs Simulation Screen */}
              <div className="order-2 lg:order-1 relative">
                {/* Floating terminal design */}
                <Card className="border-border/40 bg-neutral-950 text-neutral-200 overflow-hidden font-mono shadow-2xl relative z-10">
                  <CardHeader className="bg-neutral-900 px-4 py-3 border-b border-border/20 flex flex-row items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <Terminal className="size-4 text-primary" />
                      <span className="text-[10px] uppercase tracking-wider font-semibold">Agent Command Log</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-destructive" />
                      <span className="size-2 rounded-full bg-yellow-500" />
                      <span className="size-2 rounded-full bg-emerald-500" />
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 text-xs h-[230px] overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-white/10">
                    <AnimatePresence>
                      {agentLogs.map((log, i) => (
                        <motion.div
                          key={`${log}-${i}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="flex items-start gap-1.5 py-0.5 border-l-2 border-primary/20 pl-2 leading-relaxed text-[11px]"
                        >
                          <span className="text-primary shrink-0">&gt;</span>
                          <span>{log}</span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {agentLogs.length === 0 && (
                      <div className="flex h-full items-center justify-center text-muted-foreground text-[10px] animate-pulse">
                        Waking agent node...
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Floating highlight ring */}
                <div className="absolute inset-0 bg-primary/5 blur-[50px] pointer-events-none rounded-xl" />
              </div>

              {/* Text Controls */}
              <div className="space-y-6 order-1 lg:order-2">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase text-primary tracking-wider">
                  Specialized AI nodes
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Deploy autonomous spatial agents.
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Toggle specialized AI nodes to compute routing paths, simulate residential zoning density limits, and evaluate air quality values under city plans.
                </p>

                {/* Selector Tabs */}
                <div className="flex flex-col gap-3 pt-2">
                  {[
                    { id: "transit", title: "TransitAgent Node", desc: "Models subway, rail, and bus route isochrone coverage values.", icon: MapPin, color: "hover:border-blue-500/30" },
                    { id: "zoning", title: "ZoningAgent Node", desc: "Computes mixed-use housing compliance and density guidelines.", icon: Building, color: "hover:border-indigo-500/30" },
                    { id: "eco", title: "EcoAgent Node", desc: "Simulates thermal heat offsets and canopy green space additions.", icon: Trees, color: "hover:border-emerald-500/30" }
                  ].map((agent) => {
                    const isSelected = activeAgent === agent.id
                    return (
                      <button
                        key={agent.id}
                        onClick={() => setActiveAgent(agent.id as any)}
                        className={cn(
                          "flex items-start gap-4 p-3 rounded-xl border transition-all text-left cursor-pointer",
                          isSelected 
                            ? "bg-primary/5 border-primary/45 shadow-sm" 
                            : "bg-transparent border-border/40 hover:bg-muted/10",
                          agent.color
                        )}
                      >
                        <div className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                          isSelected ? "bg-primary text-white border-primary" : "bg-muted/30 text-muted-foreground border-border"
                        )}>
                          <agent.icon className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-foreground">{agent.title}</h4>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{agent.desc}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 5. INTERACTIVE ZONING & SPATIAL DEMO SECTION */}
        <section id="demo" className="py-20 md:py-28 bg-muted/20 border-b border-border/40 relative">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase text-primary tracking-wider">
                Live Simulator Sandbox
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Simulate district scenarios in real time.
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Add, toggle, or remove infrastructure overlays and watch computed scores adjust instantly.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
              {/* Parameters checkboxes card */}
              <Card className="border-border/40 dark:bg-card/40 dark:backdrop-blur-md">
                <CardHeader className="p-6 border-b border-border/40">
                  <CardTitle className="text-sm font-bold">Simulator Controls</CardTitle>
                  <CardDescription className="text-[10px]">Toggle zoning variables to recalculate</CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {[
                    { key: "subway", label: "Add Subway Link", cost: "+14 Transit, +5 Walk, -2 Eco", active: sandboxOptions.subway },
                    { key: "pedestrian", label: "Pedestrianize Broadway", cost: "+16 Walk, +12 Eco, -3 Transit", active: sandboxOptions.pedestrian },
                    { key: "greenery", label: "Expand Canopy Greenery", cost: "+18 Eco, +4 Walk, +1 Transit", active: sandboxOptions.greenery },
                    { key: "highrise", label: "Construct High-Rise Zoning", cost: "-6 Transit, -8 Walk, -10 Eco", active: sandboxOptions.highrise }
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => toggleSandbox(opt.key as any)}
                      className={cn(
                        "flex w-full items-center justify-between p-3.5 rounded-xl border text-left cursor-pointer transition-all",
                        opt.active 
                          ? "bg-primary/10 border-primary text-foreground shadow-sm shadow-primary/5" 
                          : "bg-transparent border-border/40 hover:bg-muted/10 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold block">{opt.label}</span>
                        <span className="text-[9px] font-mono text-muted-foreground block">{opt.cost}</span>
                      </div>
                      <div className={cn(
                        "size-4 rounded border flex items-center justify-center shrink-0",
                        opt.active ? "bg-primary border-primary text-white" : "border-border/60 bg-background"
                      )}>
                        {opt.active && <Check className="size-3 stroke-[3]" />}
                      </div>
                    </button>
                  ))}

                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setSandboxOptions({ subway: false, pedestrian: false, greenery: false, highrise: false })}
                    className="w-full cursor-pointer text-xs flex items-center gap-1.5"
                  >
                    <RefreshCw className="size-3.5" />
                    Reset Simulation variables
                  </Button>
                </CardContent>
              </Card>

              {/* Gauges display card */}
              <Card className="border-border/40 dark:bg-card/40 dark:backdrop-blur-md lg:col-span-2 flex flex-col justify-between">
                <CardHeader className="p-6 border-b border-border/40 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold">Computed Urban Score metrics</CardTitle>
                    <CardDescription className="text-[10px]">Real-time edge GIS analysis feedback</CardDescription>
                  </div>
                  <span className="text-[10px] font-mono text-primary font-bold">Model update latency: 12ms</span>
                </CardHeader>
                <CardContent className="p-8 flex-1 flex flex-col justify-center gap-8">
                  {[
                    { label: "Pedestrian Walkability Index", val: metrics.walkability, icon: Activity, color: "bg-indigo-500", track: "bg-indigo-500/10" },
                    { label: "Environmental Eco-Health Score", val: metrics.ecoHealth, icon: Trees, color: "bg-emerald-500", track: "bg-emerald-500/10" },
                    { label: "Public Transit Access Coverage", val: metrics.transitAccess, icon: MapPin, color: "bg-blue-500", track: "bg-blue-500/10" }
                  ].map((gauge) => (
                    <div key={gauge.label} className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <div className="flex items-center gap-2">
                          <gauge.icon className="size-4 text-muted-foreground" />
                          <span>{gauge.label}</span>
                        </div>
                        <span className="font-bold font-mono text-foreground text-sm">{gauge.val} / 100</span>
                      </div>
                      
                      {/* Bar Gauge */}
                      <div className={`h-2.5 w-full rounded-full ${gauge.track} overflow-hidden border border-border/20`}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${gauge.val}%` }}
                          transition={{ type: "spring", stiffness: 120, damping: 18 }}
                          className={`h-full rounded-full ${gauge.color} shadow-sm shadow-black/10`}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

            </div>
          </div>
        </section>

        {/* 6. PIPELINE & ARCHITECTURE SECTION */}
        <section className="py-20 md:py-28 border-b border-border/40 relative">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase text-primary tracking-wider">
                System flow
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                High-performance GIS Ingestion pipeline.
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Raw geospatial networks are parsed, simulated, and cached dynamically at the edge.
              </p>
            </div>

            {/* Architecture SVG diagram grid */}
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 relative">
              {[
                { step: "01", icon: Globe, label: "Geospatial Ingestion", desc: "Downloads regional road networks, building limits, and park plots from OSM." },
                { step: "02", icon: Database, label: "PostGIS Conversion", desc: "Indexes coordinate geometry features into optimized SQL arrays." },
                { step: "03", icon: Cpu, label: "GNN Agent Scoring", desc: "Computes isochrone metrics, walkability trends, and environmental levels." },
                { step: "04", icon: Layers, label: "Edge Vector Tiles", desc: "Serves optimized client-side raster caches dynamically under 200ms." }
              ].map((item, i) => (
                <Card key={item.label} className="border-border/40 bg-card/60 backdrop-blur-md relative overflow-hidden h-full">
                  {/* Decorative step index watermark */}
                  <span className="absolute -top-3 -right-3 text-7xl font-extrabold text-border/20 dark:text-border/5 select-none pointer-events-none font-mono">
                    {item.step}
                  </span>
                  <CardContent className="p-6 pt-8 space-y-4">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
                      <item.icon className="size-5" />
                    </div>
                    <h4 className="text-xs font-bold text-foreground leading-tight">{item.label}</h4>
                    <p className="text-muted-foreground text-[11px] leading-relaxed">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 7. STATISTICS SECTION */}
        <section className="py-20 md:py-24 bg-neutral-950 text-white border-b border-border/40 relative">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 grid-cols-2 md:grid-cols-4 text-center">
              {[
                { val: "50M+", label: "Geom Data Points Ingested" },
                { val: "<200ms", label: "Model update latency at edge" },
                { val: "42%", label: "Average transit network gain" },
                { val: "140+", label: "Planning organizations active" }
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="space-y-1.5"
                >
                  <h3 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-white to-white/60 bg-clip-text text-transparent">
                    {stat.val}
                  </h3>
                  <p className="text-neutral-400 text-[10px] font-semibold uppercase tracking-wider">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. TESTIMONIALS SECTION */}
        <section className="py-20 md:py-28 border-b border-border/40">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase text-primary tracking-wider">
                Planning success stories
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Recommended by industry-leading planning studios.
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                See how teams leverage UrbanMind AI to evaluate development layouts.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
              {[
                {
                  quote: "UrbanMind has completely modernized our transit modeling workflow. We model walkability scores for massive subway expansions in seconds instead of weeks.",
                  author: "Dr. Marcus Vane",
                  role: "Chief Spatial Scientist, Metroworks Group",
                  avatar: "M"
                },
                {
                  quote: "Ingesting raw GeoJSON grids and watching simulated heat-maps update at edge is revolutionary. Perfect SaaS canvas architecture for local planning boards.",
                  author: "Sarah Jenkins",
                  role: "Lead Zoning Architect, EcoGrid Agency",
                  avatar: "S"
                },
                {
                  quote: "Supabase client wrappers and TypeScript configurations make the foundation highly customizable. The MapLibre dynamic layering runs fast on all browsers.",
                  author: "Elena Rostova",
                  role: "Director of GIS Systems, VeloCity Planning",
                  avatar: "E"
                }
              ].map((t, i) => (
                <motion.div
                  key={t.author}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <Card className="border-border/40 dark:bg-card/40 dark:backdrop-blur-md h-full flex flex-col justify-between">
                    <CardContent className="p-6 space-y-6 flex-1 flex flex-col justify-between">
                      <p className="text-muted-foreground text-xs leading-relaxed italic">
                        "{t.quote}"
                      </p>
                      
                      <div className="flex items-center gap-3 pt-4 border-t border-border/30">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold">
                          {t.avatar}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-foreground truncate">{t.author}</h4>
                          <p className="text-[10px] text-muted-foreground truncate capitalize">{t.role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. FAQ ACCORDION SECTION */}
        <section className="py-20 md:py-28 bg-muted/20 border-b border-border/40">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16 space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase text-primary tracking-wider">
                Support
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Frequently Asked Questions</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Got questions about the mapping sandbox or dataset loading rules? We have answers.
              </p>
            </div>

            <div className="space-y-3.5">
              {faqs.map((faq, i) => {
                const isOpen = activeFaq === i
                return (
                  <Card key={faq.q} className="border-border/40 overflow-hidden bg-card/65">
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : i)}
                      className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-semibold text-xs text-foreground cursor-pointer focus:outline-none"
                    >
                      <span>{faq.q}</span>
                      <HelpCircle className={cn("size-4 text-muted-foreground shrink-0 transition-transform", isOpen && "text-primary rotate-18")} />
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                        >
                          <div className="px-6 pb-4 pt-1 border-t border-border/20 text-xs text-muted-foreground leading-relaxed">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* 10. PREMIUM CONTACT SECTION */}
        <section className="py-20 md:py-28 relative">
          {/* Radial brand glow overlay */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-96 rounded-full bg-primary/10 blur-[130px] pointer-events-none" />

          <div className="mx-auto max-w-lg px-4 sm:px-6 lg:px-8 relative z-10">
            <Card className="border-border/40 bg-card/50 dark:backdrop-blur-md shadow-2xl">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4 border border-primary/20">
                  <Mail className="size-5 animate-pulse" />
                </div>
                <CardTitle className="text-xl font-bold tracking-tight">Connect with GIS Architects</CardTitle>
                <CardDescription className="text-xs">
                  Request custom tile layouts, licensing quotes, or planning sandbox support.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <AnimatePresence mode="wait">
                  {!emailSubmitted ? (
                    <motion.form
                      key="form"
                      onSubmit={handleFormSubmit}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <User className="size-3.5" />
                          Full Name
                        </label>
                        <Input
                          type="text"
                          placeholder="Jane Doe"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          required
                          disabled={formLoading}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <Mail className="size-3.5" />
                          Work Email
                        </label>
                        <Input
                          type="email"
                          placeholder="name@organization.com"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          required
                          disabled={formLoading}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                          <Building className="size-3.5" />
                          Company / Planning Board
                        </label>
                        <Input
                          type="text"
                          placeholder="Metropolitan Planning Office"
                          value={formData.org}
                          onChange={(e) => setFormData(prev => ({ ...prev, org: e.target.value }))}
                          required
                          disabled={formLoading}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                          Message
                        </label>
                        <textarea
                          placeholder="Briefly describe your spatial simulation requirements..."
                          value={formData.message}
                          onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                          required
                          disabled={formLoading}
                          className="flex min-h-[80px] w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>

                      <Button type="submit" className="w-full cursor-pointer mt-2" disabled={formLoading}>
                        {formLoading ? "Sending..." : "Submit Inquiry"}
                      </Button>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4 }}
                      className="text-center py-8 space-y-4"
                    >
                      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        <Check className="size-6 stroke-[3]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground">Inquiry successfully submitted!</h4>
                        <p className="text-xs text-muted-foreground mt-1 max-w-[280px] mx-auto leading-relaxed">
                          Thank you for connecting. An UrbanMind AI GIS architect will reach out via email within 24 hours.
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setEmailSubmitted(false)} className="cursor-pointer text-xs">
                        Submit another response
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </div>
        </section>

      </main>

      {/* 11. FOOTER SECTION */}
      <footer className="border-t border-border/40 bg-neutral-950 text-neutral-400 py-16 text-xs relative overflow-hidden">
        {/* Glow */}
        <div className="absolute -bottom-40 -left-40 size-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 pb-12 border-b border-white/10">
            {/* Logo Column */}
            <div className="space-y-4">
              <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-white/90">
                <div className="flex size-7 items-center justify-center rounded bg-white/10 text-white font-bold text-xs">
                  U
                </div>
                <span className="font-semibold text-sm">UrbanMind AI</span>
              </Link>
              <p className="text-neutral-500 text-[11px] leading-relaxed pr-4">
                Next-generation spatial analytics, zoning overrides modeling, and pedestrian metrics simulations powered by graph neural agents.
              </p>
            </div>

            {/* Platform Column */}
            <div className="space-y-3">
              <h5 className="font-bold text-neutral-200 uppercase tracking-widest text-[9px]">Platform</h5>
              <div className="flex flex-col gap-2 font-medium">
                <Link href="/dashboard" className="hover:text-white transition-colors">Spatial Canvas</Link>
                <Link href="#demo" className="hover:text-white transition-colors">Simulation Sandbox</Link>
                <Link href="/docs" className="hover:text-white transition-colors">API References</Link>
                <Link href="#pricing" className="hover:text-white transition-colors">Pricing Levels</Link>
              </div>
            </div>

            {/* Resources Column */}
            <div className="space-y-3">
              <h5 className="font-bold text-neutral-200 uppercase tracking-widest text-[9px]">Resources</h5>
              <div className="flex flex-col gap-2 font-medium">
                <Link href="/docs" className="hover:text-white transition-colors">Documentation</Link>
                <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                <Link href="#faq" className="hover:text-white transition-colors">FAQ Index</Link>
              </div>
            </div>

            {/* Newsletter Column */}
            <div className="space-y-3">
              <h5 className="font-bold text-neutral-200 uppercase tracking-widest text-[9px]">Stay Connected</h5>
              <p className="text-neutral-500 text-[11px] leading-relaxed">
                Join our newsletter for the latest spatial modeling heuristics.
              </p>
              <div className="flex gap-2">
                <Input type="email" placeholder="name@email.com" className="h-8 text-xs bg-white/5 border-white/10 rounded-md placeholder:text-neutral-600 focus-visible:ring-1 focus-visible:ring-primary text-neutral-200" />
                <Button size="xs" className="h-8 px-3 cursor-pointer shrink-0 font-semibold">Join</Button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-neutral-500 text-[11px]">
            <p>© {new Date().getFullYear()} UrbanMind AI. All rights reserved. Registered SaaS platform.</p>
            <div className="flex gap-4">
              <Link href="https://github.com" className="hover:text-white transition-colors">GitHub</Link>
              <Link href="https://twitter.com" className="hover:text-white transition-colors">Twitter</Link>
              <Link href="https://linkedin.com" className="hover:text-white transition-colors">LinkedIn</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

# UrbanMind AI — Premium Urban Intelligence Platform

UrbanMind AI is a production-grade spatial modeling and accessibility analytics SaaS platform inspired by Apple, Stripe, Linear, and Vercel design systems. It enables urban planners, architects, and government agencies to simulate zoning modifications, evaluate walkability trends, and visualize spatial data overlays instantly.

Built using the cutting-edge React 19 and Next.js 16 (App Router) features, it features an elegant dark slate color theme, smooth layout animations, interactive OSM vector maps, and deep charts.

---

## 🛠️ Technology Stack

* **Core**: Next.js 16 (App Router), React 19, TypeScript
* **Styling**: Tailwind CSS 4, shadcn/ui, CSS-first token configuration
* **Animations**: Framer Motion layout transitions and entrance micro-animations
* **Data Visualizations**: Recharts Area, Bar, and Line metrics
* **Mapping Engine**: MapLibre GL, OpenStreetMap raster/vector tilesets
* **Backend Database & Identity**: Supabase (via server-side `@supabase/ssr` cookies and client-side SDK)
* **Deployment target**: Vercel

---

## 📁 Feature-Based Directory Architecture

The project organizes modules around cohesive features to maintain modular boundaries:

```
e:\urbanmind-ai
├── database/                 # SQL schemas and triggers
│   └── schema.sql            # Table blueprints for profiles, layers, metrics
├── public/                   # Static icons and metadata assets
├── src/
│   ├── app/                  # App routes, APIs, and layouts
│   │   ├── (auth)/           # Split-screen Login / Sign Up templates
│   │   ├── (dashboard)/      # Tabbed workspace canvas coordinator
│   │   ├── api/              # Route handlers returning metric/layer JSON
│   │   ├── layout.tsx        # Global font and theme providers wrapper
│   │   ├── loading.tsx       # Global layout transition loading spinner
│   │   ├── error.tsx         # Recovery Error Boundary template
│   │   └── page.tsx          # Marketing landing page with pricing grid
│   ├── components/           # Core atomic elements
│   │   ├── ui/               # Reusable UI primitives (Button, Card, Dialog, Tabs)
│   │   └── shared/           # Compound layout components (Header, Sidebar, Toggle)
│   ├── features/             # Modular dashboard business modules
│   │   ├── map/              # MapLibre GL Map view & active layer checkbox lists
│   │   ├── analytics/        # Recharts trends & district environmental charts
│   │   └── auth/             # Login / Sign up handlers & forms
│   ├── lib/                  # Integrations and utilities
│   │   ├── supabase/         # Client, Server, and Middleware factory helpers
│   │   └── utils.ts          # Core styling utility helper
│   ├── styles/               # Main styles folder
│   │   └── globals.css       # Tailwind v4 configuration and variables
│   └── proxy.ts              # Next.js 16 Request Proxy (replacing middleware.ts)
```

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have Node.js 20+ and npm installed.

### 2. Environment Setup
Copy the template environment variables:
```bash
cp .env.example .env.local
```
Update `.env.local` with your actual Supabase URL, anon public key, and optional MapLibre tile styles.

### 3. Database Scaffolding
Copy the DDL commands from `database/schema.sql` and run them inside your Supabase Project's SQL Editor to set up:
* `profiles` (integrated with `auth.users` via triggers)
* `projects`
* `map_layers`
* `urban_metrics`

### 4. Running the Development Server
Install dependencies and spin up the hot-reloading server:
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Compiling a Production Build
Compile and typecheck:
```bash
npm run build
```

---

## 💡 Important Next.js 16 Note

This project utilizes the **Next.js 16** conventions. Note that:
* The legacy `middleware.ts` file convention is deprecated. We utilize `src/proxy.ts` exporting a named `proxy()` handler to intercept and control routing dynamically.
* Tailwind v4 is integrated as a CSS-first setup in `globals.css` with `@theme inline` variables.

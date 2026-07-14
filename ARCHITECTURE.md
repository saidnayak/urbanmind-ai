# Architecture Documentation — UrbanMind AI

This document details the system design, file flow, authentication lifecycle, and UI specifications of the UrbanMind AI SaaS application.

---

## 🏗️ Architectural Philosophy

The application utilizes a **feature-based modular structure** inside the `src/` directory. Rather than organizing by simple file-type folders (e.g., placing all files under a global `components` or `hooks` folder), codebase domains are grouped together as self-contained feature slices under `src/features/`.

This ensures:
* **High Cohesion**: Related code (visual components, fetch hooks, data models) lives close together.
* **Low Coupling**: Features communicate using clean API boundaries or generic UI primitives under `src/components/ui/`.
* **Scale Readiness**: Adding a new feature slice (e.g. `zoning-simulations`) does not clutter general folders.

```mermaid
graph TD
    A[Marketing Landing Page] --> B[Auth Forms]
    B --> C[Supabase Auth Provider]
    C --> D[Dashboard Page Canvas]
    D --> E[Sidebar & Header Nav]
    D --> F[Spatial Map View feature]
    D --> G[Metrics Analytics View feature]
    F --> H[MapLibre & OSM tiles]
    G --> I[Recharts Graphs]
```

---

## 🔐 Session Management & Routing Lifecycle

The routing lifecycle enforces secure access control before page loading occurs.

### Next.js 16 Request Proxy Flow
Instead of legacy middlewares, request intercepting occurs in `src/proxy.ts`:

1. **Incoming Request**: A user hits a URL (e.g., `/dashboard`).
2. **Proxy Intercept**: The `proxy` handler intercepts the request at edge.
3. **Session Refresh**: It contacts the Supabase API to fetch cookie tokens. If active, it refreshes the session cookie on the response headers.
4. **Auth Enforcement**:
   * If a user requests `/dashboard` but has no active session cookie, they are redirected to `/login?redirectTo=/dashboard`.
   * If a logged-in user requests `/login` or `/signup`, they are redirected to `/dashboard`.
   * Static assets (`_next`, favicons, images) are skipped using path matcher exclusion rules.

---

## 📊 Database & Data Flow Architecture

The data layout is built around the PostgreSQL Supabase framework with secure Row Level Security (RLS) rules.

### DDL Tables and Schema relationships
```
profiles (auth.users id)
   └── projects (owner_id)
          ├── map_layers (project_id)
          └── urban_metrics (project_id)
```

1. **User Auth Sign Up**: A new user signs up in `auth.users`.
2. **Auto-Profile Trigger**: An SQL trigger `on_auth_user_created` calls the database trigger function `public.handle_new_user()` to instantiate a matching row inside `public.profiles`.
3. **Project Isolation**: Row-Level Security rules check user IDs against `projects.owner_id`, isolating analytics data and GeoJSON layers from other users.

---

## 🎨 CSS Variables & Design Guidelines

The styling uses Tailwind CSS v4's CSS variables system defined in `src/app/globals.css`. 

### Key Style Rules
* **OKLCH Gradients**: Light and Dark mode colors use OKLCH syntax for clean color transitions.
* **Glassmorphism**: Component cards use a semi-transparent card background (`bg-card/45 backdrop-blur-md`) with soft glowing borders (`border-border/40 hover:border-primary/45`) to reflect a modern SaaS UI.
* **Animations**: Entrance layout movements leverage Framer Motion to prevent jarring layout shifts.

---

## 🗺️ Spatial Canvas & Charts Integration

### 1. Spatial Engine (MapLibre GL)
* **Tileset**: Integrates with OpenStreetMap dark matter raster tilesets (hosted by CartoDB) to match the dark theme aesthetics.
* **State Sync**: Floating layer overlays sync checkbox states to toggle layer opacity directly in the MapLibre instance without map re-renders.
* **Inspect View**: Click handlers capture feature geometry attributes and render metadata details inside a slide-out feature panel.

### 2. Metric Charts (Recharts)
* **Hydration Protection**: Charts verify mounting states on the client side (`mounted === true`) before rendering to prevent server-side HTML mismatches.
* **Styling**: Charts bind colors to CSS variables (e.g., `var(--color-primary)`, `var(--color-chart-2)`) dynamically adjusting coordinate nodes when theme modes toggle.

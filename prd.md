Here’s your Pitbox PRD (Claude Code–friendly version) formatted in a way that Claude Code, Windsurf, Cursor, or any agentic coding IDE can directly import to scaffold the product.
It uses Markdown front-matter + JSON-like blocks for structured parsing — ready for Claude Code’s “Generate app” or “Define project spec” modes.

⸻


---
title: "Pitbox MVP Product Requirements Document"
version: "0.4"
author: "Michael Ryberg Hartmann"
status: "MVP Definition"
date: "2025-10-27"
---

# 🏎️ Pitbox – Unified Karting Management App

## 1. Overview
Pitbox simplifies race-weekend and practice-day management for UAE karting teams, parents, and drivers.  
It combines event creation, registration, and roster tracking in one reactive, Nordic-styled interface.

---

## 2. Vision
> “One calm place to manage the chaos of racing.”

- Seamless signup for **Race Weekends** & **Practice Days**.  
- Reactive, mobile-first design with light, minimal Nordic aesthetic.  
- Auto-prefilled driver info to reduce repetitive input.  
- Built for families, teams, and local organizers.

---

## 3. Core Users
```json
[
  {
    "role": "Driver",
    "goals": [
      "See upcoming races and practice sessions",
      "Register instantly using prefilled details",
      "Track confirmed events and status"
    ]
  },
  {
    "role": "Parent",
    "goals": [
      "Manage one or more driver profiles",
      "Sign up children for events",
      "Receive confirmations and logistical info"
    ]
  },
  {
    "role": "TeamOwner",
    "goals": [
      "Create Race Weekends or Practice Days",
      "Manage rosters and attendance",
      "Track driver participation and capacity"
    ]
  }
]


⸻

4. Scope (MVP)

{
  "included": [
    "Role-based authentication (Driver, Parent, TeamOwner)",
    "Pre-loaded UAE race calendar (IAME UAE + Rotax UAE)",
    "Event creation by TeamOwners (Practice Days)",
    "Parent/Driver registration with prefilled driver data",
    "Roster view for TeamOwners with realtime updates",
    "Weekend/Practice Pack summary export"
  ],
  "excluded": [
    "Payments",
    "Telemetry or timing data",
    "Scrutineering or license validation"
  ]
}


⸻

5. Core Flows

{
  "ParentOrDriverSignUp": {
    "steps": [
      "Open Calendar (toggle Race / Practice)",
      "Select event",
      "Tap 'Join Event'",
      "Prefilled form: name, class, number, team, optional chassis/engine",
      "Confirm → status = confirmed or pending team approval",
      "View confirmation summary"
    ]
  },
  "TeamOwnerCreateEvent": {
    "steps": [
      "Open Dashboard → Create Event",
      "Select type: RaceWeekend | PracticeDay",
      "Enter title, date, track, capacity, classes",
      "Publish event",
      "View live roster as signups arrive"
    ]
  }
}


⸻

6. Functional Requirements

[
  {"id":"FR-1","feature":"Role Authentication","desc":"Email/OTP login with selectable roles"},
  {"id":"FR-2","feature":"Parent–Driver Linking","desc":"Parent can link one or more driver profiles"},
  {"id":"FR-3","feature":"Prefilled Driver Profile","desc":"Driver info auto-populates registration forms"},
  {"id":"FR-4","feature":"Event Calendar","desc":"Unified list of RaceWeekends & PracticeDays"},
  {"id":"FR-5","feature":"Event Details","desc":"Track map, info, CTA to join"},
  {"id":"FR-6","feature":"Sign-Up Flow","desc":"Reactive confirmation, status updates"},
  {"id":"FR-7","feature":"TeamOwner Event Creation","desc":"Create custom practice or race events"},
  {"id":"FR-8","feature":"Roster View","desc":"Live list of signed-up drivers"},
  {"id":"FR-9","feature":"Realtime Updates","desc":"Websocket/Realtime sync for signups"},
  {"id":"FR-10","feature":"Event Pack","desc":"Auto-generated info sheet downloadable"},
  {"id":"FR-11","feature":"Design System","desc":"Nordic minimalism, light palette, soft motion"},
  {"id":"FR-12","feature":"Offline Mode","desc":"Cache calendar and packs for trackside use"}
]


⸻

7. Design & Interaction

{
  "palette": {
    "primary": "#0077B6",
    "background": "#FFFFFF",
    "surface": "#F5F7FA",
    "text": "#1E1E1E"
  },
  "typography": "Manrope / Inter",
  "motion": "ease-in-out 200–300ms transitions",
  "layout": "card-based, generous whitespace, rounded 12px components",
  "tone": "friendly, clear, concise",
  "responsive": true
}


⸻

8. Data Model

{
  "User": {
    "fields": ["id","name","email","phone","roles[]","linked_driver_ids[]","team_ids[]"]
  },
  "DriverProfile": {
    "fields": ["driver_id","name","class","racing_number","chassis_id","engine_id"]
  },
  "Team": {
    "fields": ["id","name","logo_url","owner_user_id"]
  },
  "Track": {
    "fields": ["id","name","emirate","map_link"]
  },
  "Event": {
    "fields": ["id","type","title","series_name","start_date","end_date","track_id","classes[]","capacity","notes","created_by_team_id"]
  },
  "Registration": {
    "fields": ["id","event_id","driver_id","parent_id","team_id","status","class_selected","auto_filled"]
  },
  "EventPack": {
    "fields": ["event_id","driver_id","arrival_time","notes","track_link","fee_breakdown[]"]
  }
}


⸻

9. Tech Stack

{
  "frontend": ["React","Next.js","TailwindCSS","FramerMotion"],
  "backend": ["Supabase (Postgres + Auth + Realtime)"],
  "hosting": ["Vercel","AWS Amplify"],
  "api": ["GraphQL or REST"],
  "realtime": ["Supabase Realtime listeners"]
}


⸻

10. Release Plan

{
  "phase1": {
    "label": "MVP Q1 2026",
    "features": [
      "Authentication + roles",
      "Prefilled driver registration",
      "TeamOwner event creation (Practice Days)",
      "Roster view",
      "Event Pack export"
    ]
  },
  "phase2": {
    "label": "Enhancements",
    "features": [
      "Payments",
      "Push notifications",
      "Attendance check-in via QR",
      "Driver stats dashboard"
    ]
  }
}


⸻

11. KPIs

[
  {"metric":"avg_signup_time_sec","target":45},
  {"metric":"practice_sessions_booked_pct","target":80},
  {"metric":"roster_accuracy_pct","target":95},
  {"metric":"team_owner_nps","target":8}
]


⸻

12. Summary

Pitbox unifies karting coordination across UAE tracks —
drivers and parents register in seconds, team owners manage effortlessly.
A reactive, Nordic interface brings calm precision to race preparation.

⸻


---

✅ **How to use in Claude Code / Windsurf / Cursor**
1. Copy everything above (the entire markdown block).  
2. Paste it into Claude Code as a new file named `PRD_Pitbox.md`.  
3. Use commands like:
   - “Generate React app structure from this PRD.”
   - “Create Supabase schema based on the Data Model section.”
   - “Generate signup flow UI from FR-3 and FR-6.”

Would you like me to add **component scaffolding hints** next (e.g. suggested React component names and folder structure) to make code generation even faster?
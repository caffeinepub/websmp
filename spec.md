# WebSmp

## Current State
App uses Internet Identity for auth. Landing page has rank cards + spring theme. CustomerDashboard has sidebar with DashboardHome showing stats only (no rank store). AdminDashboard exists. Cart, purchase tickets, services, support, notifications all in Motoko backend.

## Requested Changes (Diff)

### Add
- Google-style OAuth button on LandingPage (triggers II login)
- Rank store section inside DashboardHome visible immediately after login
- Notification dropdown panel in CustomerDashboard header
- Cart slide-in panel from right accessible from header button
- Futuristic spring-gaming premium theme

### Modify
- App.tsx: fix routing so view transitions properly after login
- index.css: futuristic palette (pastel green, neon cyan, soft purple, glass white, gold)
- LandingPage: Google-style login button, premium rank cards
- CustomerDashboard: notification dropdown + cart button in header
- DashboardHome: rank store grid at top
- SpringBackground: cinematic dark mountains + neon glow sky

### Remove
Nothing removed.

## Implementation Plan
1. Redesign index.css with futuristic gaming palette and glow animations
2. Upgrade SpringBackground to cinematic mountains
3. Fix App.tsx routing - show loader while adminQuery resolves
4. Update LandingPage with Google button + premium rank cards
5. Add rank store + cart slide-in panel to DashboardHome
6. Add notification dropdown to CustomerDashboard
7. Polish all components with glassmorphism, neon highlights

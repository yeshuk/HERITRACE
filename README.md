# HERITRACE — Smart Heritage Navigation

A responsive React + Vite prototype for the HERITRACE academic SDG 11 project.

## Run locally
1. Install Node.js (LTS) from https://nodejs.org/
2. Extract this ZIP.
3. Open the `HERITRACE` folder in VS Code.
4. Open Terminal in VS Code and run:

   npm install
   npm run dev

5. Open the local URL shown in the terminal (usually http://localhost:5173).

## Included prototype features
- Responsive multi-page style navigation
- Search by historical/current/demo alternative names
- Old-to-new name converter
- OpenStreetMap + Leaflet interactive markers
- Landmark detail pages
- Selectable walking-tour planner
- Community contribution form (local demo interaction)
- Admin dashboard overview (demo only)
- SDG 11 project explanation
- UI entry points for QR, audio, multilingual and offline concepts

## Important limitations
- The included Tirupati place-name records, name pairs, coordinates, stories and images are demonstration content only. They are not verified historical facts. Replace them with sourced records before presenting them as real.
- Community form submissions are not sent to a server.
- Authentication, admin permissions, database persistence, image uploads, approval workflows, real route optimization, QR scanning, audio playback, and true offline caching are not implemented. They require a backend and additional integration.
- The map requires an internet connection to load OpenStreetMap tiles.

## Suggested next production steps
Add a backend (for example, Node/Express + PostgreSQL), secure authentication, source/evidence fields, moderation and approval workflows, and a routing service for pedestrian directions.

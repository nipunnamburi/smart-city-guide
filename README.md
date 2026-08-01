# 🌐 Hyderabad Smart City Guide & IoT Dashboard

**Live Demo**: [https://smart-city-guide.vercel.app/](https://smart-city-guide.vercel.app/)

Hyderabad Smart City Guide is a premium, single-screen viewport GIS dashboard and travel planner designed to monitor urban parameters, evaluate transport pathways, and generate low-pollution tourist itineraries in Hyderabad, India.

---

## ⚡ Key Features

*   **📍 Hussain Sagar GIS Engine**: Interactive map canvas centered on Hussain Sagar Lake (`17.4241, 78.4746`), loading CartoDB tiles and customized category markers.
*   **🎭 Category Glyph Markers**: Map pins are enriched with visual category glyphs (e.g., 🌲 Nature/Parks, 🔬 Museums, 🛍️ Shopping, 🏰 Historical monuments, 💻 Tech districts) and instant popover tooltips.
*   **🌓 High-Contrast Dark Theme Switcher**: Toggle between a clean corporate Light mode and a sleek Midnight Blue dark mode (`#050b18`) for night operations.
*   **🛠️ Viewport Locked Layout**: Bounded layout structure (`h-screen overflow-hidden`) that scales dynamically to any screen height without page scroll bars.
*   **🗂️ Collapsible Navigation Sidebar**: Maximizes map real estate at the click of a chevron.
*   **🚇 Eco-Route Optimization**: A unified transport tab selector (Metro / Cab / Walk) that displays transit durations, costs, and carbon emission stats.
*   **🔮 AI Travel Itinerary Planner**: Interactive endpoint (`/api/ai-plan`) recommending low-pollution travel pathways based on environment preferences (Indoor Safe vs. Outdoor Scenic).

---

## 🛠️ Technology Stack

*   **Framework**: Next.js 16 (App Router)
*   **Library**: React 19 & TypeScript
*   **Styling**: TailwindCSS v4 (Custom transitions & variables)
*   **Mapping**: Leaflet.js (CartoDB Light Positron & Dark Matter styles)
*   **Icons**: Lucide React

---

## 🚀 Getting Started

### 1. Installation
Install the project dependencies locally:
```bash
npm install
```

### 2. Run the Development Server
Launch the local Node.js development server:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser to view the live dashboard.

### 3. Production Compilation
Verify correct TypeScript compilation and generate the optimized static build:
```bash
npm run build
```

---

## ☁️ Deployment

This project is fully optimized for one-click serverless deployment on **Vercel**:

1. Commit and push code changes to your GitHub repository.
2. Link the repository to your **Vercel Dashboard**.
3. Vercel will automatically detect the **Next.js** framework, execute `npm run build`, and deploy the application instantly!

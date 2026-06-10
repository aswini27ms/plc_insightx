# ⚡ PLC InsightX

**AI-powered IEC 61131-3 PLC Code Interpreter & Functional Analysis Platform**
_Built for the ABB Hackathon — "Industrial AI Command Center"_

A futuristic, neon cyber-industrial frontend dashboard that transforms PLC code (LD, ST, FBD, SFC, IL) into human-readable engineering narratives, functional analyses, and AI insights.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (opens automatically)
npm run dev

# 3. Build for production
npm run build
npm run preview
```

The app runs at **http://localhost:5173**

---

## 🎨 What's Inside

| Page | Route | What it shows |
|------|-------|---------------|
| **Landing / Hero** | `/` | Animated 3D-style logic flow visualization + CTAs |
| **Dashboard** | `/dashboard` | Stats, AI confidence gauge, live console, charts, complexity radar |
| **Upload Files** | `/upload` | Drag-and-drop, 5 IEC file types, animated parsing pipeline |
| **Analysis** | `/analysis` | 5 tabs — Narrative, Functional, Config, AI Insights, Logic flow |
| **History** | `/history` | Timeline of past analyses with filters and previews |
| **Export Reports** | `/export` | PDF / DOCX / JSON / TXT exports with animated states |
| **Settings** | `/settings` | Dark/Light toggle + accent color switcher (Blue/Purple/Green/Cyan) |

Bonus:
- 🤖 Floating **Industrial Assistant** widget (bottom-right)
- 📊 **AI Confidence Meter** circular gauge
- 💻 **Live Processing Console** (terminal animation)
- 🎯 **PLC Complexity Score** radar chart

---

## 🛠️ Tech Stack

- **React 18** + **Vite 5** — fast dev experience
- **React Router 6** — client-side routing
- **Tailwind CSS 3** — utility-first styling
- **Framer Motion 11** — animations everywhere
- **Lucide React** — icon set
- **Recharts** — charts (pie / area / radar)

---

## 🎨 Design System

Custom neon palette in `tailwind.config.js`:

| Color | Hex | Usage |
|-------|-----|-------|
| Deep Black | `#08090D` | Primary dark background |
| Electric Blue | `#00E5FF` | Primary accent |
| Neon Purple | `#A855F7` | Secondary accent |
| Neon Cyan | `#00FFD5` | Tertiary highlights |
| Signal Green | `#39FF14` | Status / success |
| Amber Warning | `#FFB800` | Warnings / timers |

Typography:
- **Orbitron** — display headings (futuristic engineering)
- **Space Grotesk** — body
- **JetBrains Mono** — code, tags, monospaced UI

---

## 📁 Project Structure

```
plc-insightx/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── TopBar.jsx
│   │   ├── GridBackground.jsx
│   │   ├── StatsCard.jsx
│   │   ├── ConfidenceMeter.jsx
│   │   ├── ProcessingConsole.jsx
│   │   ├── AssistantWidget.jsx
│   │   └── FileUpload.jsx
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── Dashboard.jsx
│   │   ├── UploadPage.jsx
│   │   ├── Analysis.jsx
│   │   ├── HistoryPage.jsx
│   │   ├── ExportPage.jsx
│   │   ├── SettingsPage.jsx
│   │   └── SubPages.jsx
│   ├── context/
│   │   └── ThemeContext.jsx
│   ├── data/
│   │   └── mockData.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

---

## 🔌 Wiring Up Your Real Backend

All mock data lives in `src/data/mockData.js`. To connect your AI parser:

1. Replace the constants in `mockData.js` with `fetch()` calls
2. The `FileUpload` component already accepts files — wire `handleFiles()` to your upload endpoint
3. The `ProcessingConsole` lines update over time — pipe websocket events into `setVisible()`

---

## 🏆 Hackathon Tips

- Show off **Logic Visualization** (Analysis → last tab) — judges love animated node graphs
- Demo the **Live Console** — it convinces viewers there's real backend work happening
- Toggle theme on stage — it's a satisfying wow moment
- Click the **bot bubble** (bottom-right) to show the assistant

Built with ⚡ for the ABB Hackathon.

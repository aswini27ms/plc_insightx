import { Routes, Route, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import GridBackground from './components/GridBackground'

import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import UploadPage from './pages/UploadPage'
import Analysis from './pages/Analysis'
import Narratives from './pages/Narrative'
import Functional from './pages/Functional'
import Configuration from './pages/Configuration'
import Chat from './pages/Chat'
import Compare from './pages/Compare'
import ExportPage from './pages/ExportPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  if (isLanding) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
      </Routes>
    )
  }

  return (
    <div className="relative flex min-h-screen">
      <GridBackground />
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar />
        <main className="flex-1 relative min-h-[calc(100vh-4rem)]">
          <Routes>
            <Route path="/dashboard"     element={<Dashboard />} />
            <Route path="/upload"        element={<UploadPage />} />
            <Route path="/analysis"      element={<Analysis />} />
            <Route path="/narratives"    element={<Narratives />} />
            <Route path="/functional"    element={<Functional />} />
            <Route path="/configuration" element={<Configuration />} />
            <Route path="/compare"       element={<Compare />} />
            <Route path="/chat"          element={<Chat />} />
            <Route path="/export"        element={<ExportPage />} />
            <Route path="/settings"      element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
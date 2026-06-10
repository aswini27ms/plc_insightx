import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Upload, Activity, FileText, GitBranch,
  Cpu, Download, Settings, Zap, ChevronLeft, MessageSquare, GitCompareArrows
} from 'lucide-react'
import { useState } from 'react'

const nav = [
  { to: '/dashboard',     label: 'Dashboard',          icon: LayoutDashboard },
  { to: '/upload',        label: 'Upload Files',       icon: Upload },
  { to: '/analysis',      label: 'Analysis',           icon: Activity },
  { to: '/narratives',    label: 'Control Narratives', icon: FileText },
  { to: '/functional',    label: 'Functional Analysis',icon: GitBranch },
  { to: '/configuration', label: 'PLC Configuration',  icon: Cpu },
  { to: '/compare',       label: 'Compare Programs',   icon: GitCompareArrows, highlight: true },
  { to: '/chat',          label: 'AI Assistant',       icon: MessageSquare },
  { to: '/export',        label: 'Export Reports',     icon: Download },
  { to: '/settings',      label: 'Settings',           icon: Settings }
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const w = collapsed ? 'w-20' : 'w-64'

  return (
    <motion.aside
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`${w} transition-all duration-300 shrink-0 h-screen sticky top-0 z-30
                  border-r dark:border-white/5 border-slate-200
                  dark:bg-bg-deep/80 bg-white/80 backdrop-blur-2xl
                  flex flex-col`}
    >
      <div className="flex items-center gap-3 px-5 h-20 border-b dark:border-white/5 border-slate-200">
        <motion.div
          whileHover={{ rotate: 90 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-accent-gradient"
        >
          <Zap className="w-5 h-5 text-white dark:text-bg-deep" strokeWidth={2.5} />
        </motion.div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="heading-display font-bold text-lg leading-none tracking-wider">
              PLC<span className="text-gradient">InsightX</span>
            </h1>
            <p className="text-[10px] dark:text-slate-400 text-slate-500 mt-1 tracking-widest uppercase">
              v2.4 · IEC 61131-3
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        {nav.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''}`
            }
          >
            <motion.span
              whileHover={{ scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="shrink-0"
            >
              <item.icon className="w-5 h-5" />
            </motion.span>
            {!collapsed && (
              <span className="flex items-center gap-2 truncate">
                {item.label}
                {item.highlight && (
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded
                                   bg-emerald-500/15 text-emerald-600 dark:text-emerald-400
                                   border border-emerald-500/30">
                    NEW
                  </span>
                )}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="m-3 p-3 rounded-xl glass">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              System Online
            </span>
          </div>
          <p className="text-[10px] dark:text-slate-400 text-slate-500 leading-relaxed">
            Parser: <span className="dark:text-slate-200 text-slate-700">Operational</span><br />
            Model: <span className="dark:text-slate-200 text-slate-700">Insight-v3</span>
          </p>
        </div>
      )}

      <button
        onClick={() => setCollapsed(c => !c)}
        className="m-3 mt-0 h-9 rounded-lg border dark:border-white/10 border-slate-200
                   hover:border-slate-400 dark:hover:border-white/30
                   dark:text-slate-400 text-slate-500 hover:text-slate-700 dark:hover:text-white
                   transition-all flex items-center justify-center"
        aria-label="Toggle sidebar"
      >
        <motion.span animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronLeft className="w-4 h-4" />
        </motion.span>
      </button>
    </motion.aside>
  )
}
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Sun, Moon, Palette, Bell, Save } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function SettingsPage() {
  const { theme, toggleTheme, accent, setAccent, accents } = useTheme()

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs font-mono uppercase tracking-widest text-neon-cyan mb-2 flex items-center gap-2">
          <SettingsIcon className="w-3.5 h-3.5" /> Preferences
        </p>
        <h1 className="heading-display text-4xl font-bold">
          System <span className="text-gradient">Settings</span>
        </h1>
      </motion.div>

      {/* Theme */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="p-6 rounded-2xl neon-border"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="heading-display font-bold text-lg">Appearance Mode</h3>
            <p className="text-sm text-slate-400 mt-1">Choose between dark control-room or frosted industrial light</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => theme !== 'dark' && toggleTheme()}
            className={`p-5 rounded-xl border-2 text-left transition-all
                        ${theme === 'dark'
                          ? 'border-neon-blue bg-neon-blue/10 shadow-neon-blue'
                          : 'border-white/10 hover:border-white/30'}`}
          >
            <Moon className="w-6 h-6 text-neon-blue mb-3" />
            <p className="font-semibold">Dark Mode</p>
            <p className="text-xs text-slate-400 mt-1">Cyberpunk control room</p>
          </button>
          <button
            onClick={() => theme !== 'light' && toggleTheme()}
            className={`p-5 rounded-xl border-2 text-left transition-all
                        ${theme === 'light'
                          ? 'border-neon-amber bg-neon-amber/10'
                          : 'border-white/10 hover:border-white/30'}`}
          >
            <Sun className="w-6 h-6 text-neon-amber mb-3" />
            <p className="font-semibold">Light Mode</p>
            <p className="text-xs text-slate-400 mt-1">Frosted industrial</p>
          </button>
        </div>
      </motion.section>

      {/* Accent */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="p-6 rounded-2xl neon-border"
      >
        <div className="flex items-center gap-2 mb-4">
          <Palette className="w-5 h-5 text-neon-purple" />
          <div>
            <h3 className="heading-display font-bold text-lg">Accent Color</h3>
            <p className="text-sm text-slate-400 mt-1">Pick your signature neon</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(accents).map(([key, a]) => (
            <button
              key={key}
              onClick={() => setAccent(key)}
              className={`p-4 rounded-xl border-2 transition-all
                          ${accent === key ? 'shadow-neon-blue' : 'border-white/10 hover:border-white/30'}`}
              style={accent === key ? { borderColor: a.primary, boxShadow: `0 0 20px ${a.primary}50` } : {}}
            >
              <div className="flex gap-2 mb-3">
                <div className="w-6 h-6 rounded-md" style={{ background: a.primary, boxShadow: `0 0 10px ${a.primary}` }} />
                <div className="w-6 h-6 rounded-md" style={{ background: a.secondary, boxShadow: `0 0 10px ${a.secondary}` }} />
              </div>
              <p className="text-sm font-medium" style={{ color: a.primary }}>{a.name}</p>
            </button>
          ))}
        </div>
      </motion.section>

      {/* Notifications */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="p-6 rounded-2xl neon-border"
      >
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-neon-amber" />
          <h3 className="heading-display font-bold text-lg">Notifications</h3>
        </div>
        <div className="space-y-3">
          {[
            { label: 'Parse completion alerts', desc: 'Notify when AI finishes analysis', on: true },
            { label: 'Anomaly warnings', desc: 'Critical insights from PLC code', on: true },
            { label: 'Weekly digest', desc: 'Email summary every Monday', on: false },
            { label: 'Safety violations', desc: 'Immediate critical alerts', on: true }
          ].map(n => (
            <div key={n.label} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <div>
                <p className="text-sm font-medium">{n.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
              </div>
              <Toggle initial={n.on} />
            </div>
          ))}
        </div>
      </motion.section>

      {/* Export prefs */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="p-6 rounded-2xl neon-border"
      >
        <div className="flex items-center gap-2 mb-4">
          <Save className="w-5 h-5 text-neon-green" />
          <h3 className="heading-display font-bold text-lg">Export Preferences</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-2 block">Default Format</label>
            <select className="w-full h-11 px-3 rounded-lg bg-white/[0.04] border border-white/10 outline-none text-sm">
              <option>PDF Report</option><option>Word DOCX</option><option>JSON Bundle</option><option>Plain Text</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-2 block">Auto-Save Reports</label>
            <select className="w-full h-11 px-3 rounded-lg bg-white/[0.04] border border-white/10 outline-none text-sm">
              <option>Never</option><option>On completion</option><option>Hourly</option>
            </select>
          </div>
        </div>
      </motion.section>
    </div>
  )
}

function Toggle({ initial }) {
  return (
    <button
      onClick={(e) => e.currentTarget.dataset.on = e.currentTarget.dataset.on === 'true' ? 'false' : 'true'}
      data-on={initial}
      className="group relative w-11 h-6 rounded-full border border-white/10
                 data-[on=true]:bg-neon-blue/30 data-[on=true]:border-neon-blue/60 transition-all"
    >
      <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-slate-400
                       group-data-[on=true]:translate-x-5 group-data-[on=true]:bg-neon-blue
                       group-data-[on=true]:shadow-neon-blue transition-all" />
    </button>
  )
}

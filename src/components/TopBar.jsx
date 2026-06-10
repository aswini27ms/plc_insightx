import { Search, Sun, Moon, Bell, User } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'

export default function TopBar() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-20 h-16 px-6 flex items-center gap-4
                       border-b border-white/5 dark:bg-bg-deep/70 bg-white/60 backdrop-blur-2xl">
      {/* Search */}
      <div className="relative flex-1 max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search variables, timers, outputs, narratives..."
          className="w-full h-10 pl-11 pr-20 rounded-xl bg-white/[0.04] dark:bg-white/[0.04]
                     border border-white/10 focus:border-neon-blue/60 focus:shadow-neon-blue
                     outline-none text-sm transition-all placeholder:text-slate-500"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1
                        px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px]
                        font-mono text-slate-400">
          <span>⌘</span>K
        </kbd>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Live status pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg
                        border border-neon-green/30 bg-neon-green/5">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse shadow-neon-green" />
          <span className="text-[11px] font-mono uppercase tracking-wider text-neon-green">Live</span>
        </div>

        {/* Notifications */}
        <button className="relative w-10 h-10 rounded-xl border border-white/10 hover:border-neon-blue/50
                           text-slate-300 hover:text-neon-blue transition-all flex items-center justify-center">
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-neon-amber shadow-[0_0_8px_#FFB800]" />
        </button>

        {/* Theme */}
        <motion.button
          onClick={toggleTheme}
          whileTap={{ scale: 0.9, rotate: 180 }}
          className="w-10 h-10 rounded-xl border border-white/10 hover:border-neon-purple/50
                     text-slate-300 hover:text-neon-purple transition-all flex items-center justify-center"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </motion.button>

        {/* Avatar */}
        <div className="flex items-center gap-3 pl-3 ml-1 border-l border-white/10">
          <div className="text-right hidden lg:block">
            <p className="text-xs font-medium leading-none">Engineer 42</p>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">ABB Hackathon</p>
          </div>
          <div className="relative w-9 h-9 rounded-xl flex items-center justify-center
                          bg-gradient-to-br from-neon-blue to-neon-purple shadow-neon-blue">
            <User className="w-4 h-4 text-bg-deep" strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </header>
  )
}

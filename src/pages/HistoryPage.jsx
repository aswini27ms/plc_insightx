import { useState } from 'react'
import { motion } from 'framer-motion'
import { History as HistoryIcon, Search, Filter, Eye, Download } from 'lucide-react'
import { recentFiles, fileTypes } from '../data/mockData'

export default function HistoryPage() {
  const [filter, setFilter] = useState('ALL')
  const [query, setQuery] = useState('')

  const filtered = recentFiles.filter(f =>
    (filter === 'ALL' || f.type === filter) &&
    f.name.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs font-mono uppercase tracking-widest text-neon-cyan mb-2 flex items-center gap-2">
          <HistoryIcon className="w-3.5 h-3.5" /> Project Archive
        </p>
        <h1 className="heading-display text-4xl font-bold">
          Analysis <span className="text-gradient">History</span>
        </h1>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search files..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/10
                       focus:border-neon-blue/60 outline-none text-sm placeholder:text-slate-500"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-slate-400" />
          {['ALL', ...fileTypes.map(f => f.id)].map(t => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all
                          ${filter === t
                            ? 'bg-neon-blue/20 border border-neon-blue/50 text-neon-blue shadow-neon-blue'
                            : 'border border-white/10 text-slate-400 hover:border-white/30 hover:text-white'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="relative pl-8">
        {/* Spine */}
        <div className="absolute left-3 top-2 bottom-2 w-px bg-gradient-to-b from-neon-blue via-neon-purple to-transparent" />

        {filtered.map((f, i) => {
          const ft = fileTypes.find(t => t.id === f.type)
          return (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="relative pb-6"
            >
              {/* Node */}
              <span
                className="absolute -left-[1.4rem] top-5 w-3 h-3 rounded-full"
                style={{ background: ft?.color, boxShadow: `0 0 12px ${ft?.color}` }}
              />

              <div className="p-5 rounded-2xl neon-border hover:shadow-neon-blue transition-shadow">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold heading-display text-xs"
                         style={{ background: `${ft?.color}15`, border: `1px solid ${ft?.color}40`, color: ft?.color }}>
                      {f.type}
                    </div>
                    <div>
                      <p className="font-semibold">{f.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">{f.size} · {f.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="chip bg-neon-green/10 border border-neon-green/30 text-neon-green">
                      {f.accuracy}% confidence
                    </span>
                    <button className="w-9 h-9 rounded-lg border border-white/10 hover:border-neon-blue/50
                                       text-slate-400 hover:text-neon-blue flex items-center justify-center transition-all">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="w-9 h-9 rounded-lg border border-white/10 hover:border-neon-purple/50
                                       text-slate-400 hover:text-neon-purple flex items-center justify-center transition-all">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Quick preview */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                  {['Narrative', 'Functional', 'Config', 'Insights'].map(g => (
                    <div key={g} className="px-3 py-2 rounded-lg bg-white/[0.02] border border-white/5 text-center">
                      <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">{g}</p>
                      <p className="text-xs text-neon-cyan mt-0.5">✓ Generated</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )
        })}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500">No files match your filter.</div>
        )}
      </div>
    </div>
  )
}

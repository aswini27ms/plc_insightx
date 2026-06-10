import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Search, Clock, CheckCircle2, Download, Sparkles } from 'lucide-react'
import { sampleNarrative, recentFiles } from '../data/mockData'

export default function Narratives() {
  const [selectedId, setSelectedId] = useState(recentFiles[0].id)
  const [query, setQuery] = useState('')

  const filtered = recentFiles.filter(f =>
    f.name.toLowerCase().includes(query.toLowerCase())
  )
  const selected = recentFiles.find(f => f.id === selectedId) || recentFiles[0]

  return (
    <div className="page-fade-in p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
          <FileText className="w-3.5 h-3.5" /> Narrative Library
        </p>
        <h1 className="heading-display text-3xl lg:text-4xl font-bold">
          Control <span className="text-gradient">Narratives</span>
        </h1>
        <p className="dark:text-slate-400 text-slate-500 mt-2 text-sm">
          Plain-English engineering descriptions of every parsed PLC program.
        </p>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        {/* Sidebar list */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search narratives..."
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-white/[0.04] border border-white/10
                         outline-none text-sm placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-2">
            {filtered.map((f, i) => (
              <motion.button
                key={f.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setSelectedId(f.id)}
                className={`w-full text-left p-3 rounded-lg border transition-all
                            ${selectedId === f.id
                              ? 'border-[color:var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.06)]'
                              : 'border-white/5 dark:border-white/5 hover:border-white/15 bg-white/[0.02]'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium truncate">{f.name}</p>
                  <span className="text-[10px] font-mono shrink-0 px-1.5 py-0.5 rounded bg-white/5 dark:text-slate-400 text-slate-500">
                    {f.type}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-[11px] dark:text-slate-500 text-slate-500 font-mono">
                  <Clock className="w-3 h-3" />
                  <span>{f.date}</span>
                  <span className="ml-auto text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {f.accuracy}%
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Article view */}
        <motion.article
          key={selected.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="neon-border p-6 lg:p-8"
        >
          {/* Article header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pb-5 mb-5 border-b border-white/5">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest dark:text-slate-500 text-slate-500 mb-1">
                Generated narrative · {selected.type}
              </p>
              <h2 className="heading-display text-2xl font-bold">{selected.name}</h2>
              <p className="text-xs dark:text-slate-400 text-slate-500 mt-1.5 font-mono">
                {selected.size} · Analyzed {selected.date} · Confidence {selected.accuracy}%
              </p>
            </div>
            <button className="btn-neon text-xs">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
          </div>

          {/* Article body */}
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-[color:var(--accent-primary)]" />
              <span className="text-[11px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500">
                AI-Generated Description
              </span>
            </div>
            {sampleNarrative.split('\n\n').map((para, i) => (
              <p
                key={i}
                className="text-[15px] leading-relaxed dark:text-slate-300 text-slate-700 mb-5"
                style={i === 0 ? { fontSize: '1.1rem', lineHeight: 1.7 } : {}}
              >
                {i === 0 && (
                  <span className="float-left heading-display text-5xl font-bold mr-2 mt-1 leading-none text-gradient">
                    {para.charAt(0)}
                  </span>
                )}
                {i === 0 ? para.substring(1) : para}
              </p>
            ))}
          </div>

          {/* Key references */}
          <div className="mt-8 pt-5 border-t border-white/5">
            <p className="text-[11px] font-mono uppercase tracking-widest dark:text-slate-500 text-slate-500 mb-3">
              Referenced Elements
            </p>
            <div className="flex flex-wrap gap-2">
              {['Motor M1', 'Sensor S1', 'E-Stop', 'Timer T1', 'Counter C1', 'Safety K1'].map(t => (
                <span key={t}
                      className="px-3 py-1.5 rounded-md text-xs font-mono
                                 dark:bg-white/[0.04] bg-slate-100 border dark:border-white/10 border-slate-200">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </motion.article>
      </div>
    </div>
  )
}

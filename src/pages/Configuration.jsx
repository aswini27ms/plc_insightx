import { useState } from 'react'
import { motion } from 'framer-motion'
import { Cpu, Clock, Hash, Variable, Search, Download } from 'lucide-react'
import { plcConfig } from '../data/mockData'

export default function Configuration() {
  const [tab, setTab] = useState('timers')
  const [query, setQuery] = useState('')

  const sections = {
    timers:    { rows: plcConfig.timers,    label: 'Timers',    icon: Clock,     color: '#F59E0B', cols: ['Name', 'Type', 'Preset', 'Current', 'Usage'],   map: r => [r.name, r.type, r.preset, r.current, r.usage] },
    counters:  { rows: plcConfig.counters,  label: 'Counters',  icon: Hash,      color: '#0EA5E9', cols: ['Name', 'Type', 'Preset', 'Current', 'Usage'],   map: r => [r.name, r.type, r.preset, r.current, r.usage] },
    variables: { rows: plcConfig.variables, label: 'Variables', icon: Variable,  color: '#A855F7', cols: ['Name', 'Type', 'Scope', 'Value'],               map: r => [r.name, r.type, r.scope, r.value] }
  }

  const active = sections[tab]
  const filtered = active.rows.filter(r =>
    active.map(r).some(v => String(v).toLowerCase().includes(query.toLowerCase()))
  )

  return (
    <div className="page-fade-in p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5" /> Hardware Registry
          </p>
          <h1 className="heading-display text-3xl lg:text-4xl font-bold">
            PLC <span className="text-gradient">Configuration</span>
          </h1>
          <p className="dark:text-slate-400 text-slate-500 mt-2 text-sm">
            Extracted timers, counters, and variables from the active program.
          </p>
        </div>
        <button className="btn-neon text-xs">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(sections).map(([key, s], i) => (
          <motion.button
            key={key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            onClick={() => setTab(key)}
            className={`neon-border p-5 text-left transition-transform hover:-translate-y-0.5
                        ${tab === key ? 'ring-2' : ''}`}
            style={tab === key ? {
              '--tw-ring-color': s.color,
              borderColor: s.color + '60'
            } : {}}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                   style={{ background: `${s.color}15`, color: s.color }}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-500 text-slate-500">
                Click to view
              </span>
            </div>
            <p className="text-[11px] dark:text-slate-400 text-slate-500 uppercase tracking-wider">{s.label}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="heading-display text-3xl font-bold" style={{ color: s.color }}>
                {s.rows.length}
              </p>
              <span className="text-xs dark:text-slate-500 text-slate-500">extracted</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={`Search ${active.label.toLowerCase()}...`}
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-white/[0.04] border border-white/10
                       outline-none text-sm placeholder:text-slate-500"
          />
        </div>
        <div className="flex gap-1.5 p-1 rounded-lg dark:bg-white/[0.03] bg-slate-100
                         border dark:border-white/5 border-slate-200">
          {Object.entries(sections).map(([key, s]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
                          ${tab === key
                            ? 'text-white shadow-sm'
                            : 'dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900'}`}
              style={tab === key ? { background: s.color } : {}}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="neon-border overflow-hidden"
      >
        <div className="px-5 py-3 border-b dark:border-white/5 border-slate-200
                        flex items-center gap-3 dark:bg-white/[0.02] bg-slate-50/50">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: active.color }} />
          <h3 className="heading-display text-sm font-bold tracking-wider"
              style={{ color: active.color }}>
            {active.label.toUpperCase()} REGISTRY
          </h3>
          <span className="text-[11px] font-mono dark:text-slate-500 text-slate-500 ml-auto">
            Showing {filtered.length} of {active.rows.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="dark:bg-white/[0.02] bg-slate-50">
                {active.cols.map(c => (
                  <th key={c} className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-widest
                                          dark:text-slate-400 text-slate-500 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-t dark:border-white/5 border-slate-200
                             hover:dark:bg-white/[0.02] hover:bg-slate-50 transition-colors"
                >
                  {active.map(row).map((v, j) => (
                    <td key={j} className={`px-5 py-3 ${j === 0 ? 'font-mono font-semibold' : 'dark:text-slate-300 text-slate-700'}`}
                        style={j === 0 ? { color: active.color } : {}}>
                      {v}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="py-12 text-center dark:text-slate-500 text-slate-400 text-sm">
              No {active.label.toLowerCase()} match your search.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

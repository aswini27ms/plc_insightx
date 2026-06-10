import { motion } from 'framer-motion'
import { GitBranch, ArrowDown, Zap, Shield, Activity, ChevronRight } from 'lucide-react'
import { ioConditions } from '../data/mockData'

const states = [
  { name: 'IDLE',           color: '#64748B', desc: 'Awaiting start signal' },
  { name: 'INIT',           color: '#0EA5E9', desc: 'Performing self-check' },
  { name: 'RUN',            color: '#10B981', desc: 'Normal production' },
  { name: 'BATCH_COMPLETE', color: '#F59E0B', desc: 'Awaiting operator ack' },
  { name: 'SAFE_STOP',      color: '#EF4444', desc: 'Manual reset required' }
]

export default function Functional() {
  const { inputs, outputs } = ioConditions
  const activeInputs  = inputs.filter(i => i.state === 'Active').length
  const activeOutputs = outputs.filter(o => o.state === 'Energized').length

  return (
    <div className="page-fade-in p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
            <GitBranch className="w-3.5 h-3.5" /> Logic Mapping
          </p>
          <h1 className="heading-display text-3xl lg:text-4xl font-bold">
            Functional <span className="text-gradient">Analysis</span>
          </h1>
          <p className="dark:text-slate-400 text-slate-500 mt-2 text-sm">
            Input/output conditions, state transitions, and safety logic for conveyor_main.st
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Inputs',  value: inputs.length,  active: activeInputs,  icon: ArrowDown, c: '#0EA5E9' },
          { label: 'Total Outputs', value: outputs.length, active: activeOutputs, icon: Zap,      c: '#A855F7' },
          { label: 'States',        value: states.length,  active: 1,             icon: Activity, c: '#10B981' },
          { label: 'Safety Paths',  value: 4,              active: 4,             icon: Shield,   c: '#F59E0B' }
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="neon-border p-4"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center"
                   style={{ background: `${s.c}15`, color: s.c }}>
                <s.icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-500 text-slate-500">
                {s.active}/{s.value} active
              </span>
            </div>
            <p className="text-[11px] dark:text-slate-400 text-slate-500 uppercase tracking-wider">{s.label}</p>
            <p className="heading-display text-2xl font-bold mt-0.5">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* I/O grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="neon-border p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-sky-500/15 flex items-center justify-center">
                <ArrowDown className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              </div>
              <h3 className="heading-display font-bold tracking-wider text-sky-600 dark:text-sky-400">
                INPUTS
              </h3>
            </div>
            <span className="text-[11px] font-mono dark:text-slate-500 text-slate-500">
              {inputs.length} mapped
            </span>
          </div>

          <div className="space-y-2">
            {inputs.map((i, idx) => (
              <motion.div
                key={i.tag}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + idx * 0.04 }}
                className="flex items-center justify-between p-3 rounded-lg
                           dark:bg-white/[0.02] bg-slate-50/50 border dark:border-white/5 border-slate-200"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                      {i.tag}
                    </span>
                    <span className="text-sm font-medium truncate">{i.name}</span>
                  </div>
                  <p className="text-[11px] dark:text-slate-500 text-slate-500 mt-1 truncate">{i.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    i.state === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                  }`} />
                  <span className={`text-[11px] font-mono ${
                    i.state === 'Active' ? 'text-emerald-600 dark:text-emerald-400' : 'dark:text-slate-500 text-slate-500'
                  }`}>
                    {i.state.toUpperCase()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Outputs */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="neon-border p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-violet-500/15 flex items-center justify-center">
                <Zap className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              </div>
              <h3 className="heading-display font-bold tracking-wider text-violet-600 dark:text-violet-400">
                OUTPUTS
              </h3>
            </div>
            <span className="text-[11px] font-mono dark:text-slate-500 text-slate-500">
              {outputs.length} mapped
            </span>
          </div>

          <div className="space-y-2">
            {outputs.map((o, idx) => (
              <motion.div
                key={o.tag}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + idx * 0.04 }}
                className="flex items-center justify-between p-3 rounded-lg
                           dark:bg-white/[0.02] bg-slate-50/50 border dark:border-white/5 border-slate-200"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-700 dark:text-violet-300">
                      {o.tag}
                    </span>
                    <span className="text-sm font-medium truncate">{o.name}</span>
                  </div>
                  <p className="text-[11px] dark:text-slate-500 text-slate-500 mt-1 truncate">{o.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    o.state === 'Energized' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                  }`} />
                  <span className={`text-[11px] font-mono ${
                    o.state === 'Energized' ? 'text-emerald-600 dark:text-emerald-400' : 'dark:text-slate-500 text-slate-500'
                  }`}>
                    {o.state.toUpperCase()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* State machine */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="neon-border p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="heading-display font-bold text-lg">State Transition Diagram</h3>
            <p className="text-xs dark:text-slate-400 text-slate-500 mt-1">
              Possible operational states and the transitions between them
            </p>
          </div>
          <span className="chip dark:bg-white/[0.04] bg-slate-100 border dark:border-white/10 border-slate-200">
            {states.length} states
          </span>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-3">
          {states.map((s, i) => (
            <div key={s.name} className="flex items-center gap-3 flex-1 min-w-0">
              <motion.div
                whileHover={{ y: -2 }}
                className="flex-1 min-w-[140px] p-4 rounded-xl border-2 text-center"
                style={{
                  background: `${s.color}08`,
                  borderColor: `${s.color}40`
                }}
              >
                <div className="w-2 h-2 rounded-full mx-auto mb-2"
                     style={{ background: s.color }} />
                <p className="font-mono text-xs font-bold tracking-wider"
                   style={{ color: s.color }}>
                  {s.name}
                </p>
                <p className="text-[10px] dark:text-slate-400 text-slate-500 mt-1.5 leading-tight">
                  {s.desc}
                </p>
              </motion.div>
              {i < states.length - 1 && (
                <ChevronRight className="w-4 h-4 shrink-0 dark:text-slate-600 text-slate-400" />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Safety logic */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="neon-border p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h3 className="heading-display font-bold text-lg">Safety Logic Paths</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { name: 'E-Stop Chain',       desc: 'I0.2 → drops all Q outputs within 1 scan',     ok: true },
            { name: 'Safety Relay K1',    desc: 'I1.4 → must be active for any RUN transition', ok: true },
            { name: 'Watchdog T3',        desc: '15s cycle timeout → SAFE_STOP if exceeded',    ok: true },
            { name: 'Manual Reset I7',    desc: 'Required to exit SAFE_STOP state',             ok: true }
          ].map(p => (
            <div key={p.name}
                 className="p-3 rounded-lg dark:bg-white/[0.02] bg-slate-50/50
                            border dark:border-white/5 border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium">{p.name}</p>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> VERIFIED
                </span>
              </div>
              <p className="text-xs dark:text-slate-400 text-slate-500 font-mono">{p.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

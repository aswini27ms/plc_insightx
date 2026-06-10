import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText, GitBranch, Cpu, Sparkles, Workflow,
  AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Activity
} from 'lucide-react'
import { sampleNarrative, ioConditions, plcConfig, aiInsights } from '../data/mockData'
import LogicVisualization from '../components/LogicVisualization'

const tabs = [
  { id: 'narrative',  label: 'Control Narrative',   icon: FileText },
  { id: 'functional', label: 'Functional Analysis', icon: GitBranch },
  { id: 'config',     label: 'PLC Configuration',   icon: Cpu },
  { id: 'insights',   label: 'AI Insights',         icon: Sparkles },
  { id: 'logic',      label: 'Logic Visualization', icon: Workflow }
]

export default function Analysis() {
  const [tab, setTab] = useState('narrative')

  return (
    <div className="page-fade-in p-6 lg:p-8 space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
          <Activity className="w-3.5 h-3.5" /> Active Analysis · conveyor_main.st
        </p>
        <h1 className="heading-display text-3xl lg:text-4xl font-bold">
          Analysis <span className="text-gradient">Output</span>
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 p-2 rounded-2xl glass">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                        ${tab === t.id
                          ? 'bg-[rgba(var(--accent-primary-rgb),0.10)] text-[color:var(--accent-primary)] border border-[rgba(var(--accent-primary-rgb),0.30)]'
                          : 'border border-transparent dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900'}`}
          >
            <t.icon className="w-4 h-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'narrative'  && <NarrativeTab />}
          {tab === 'functional' && <FunctionalTab />}
          {tab === 'config'     && <ConfigTab />}
          {tab === 'insights'   && <InsightsTab />}
          {tab === 'logic'      && <LogicVisualization />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------- Narrative ---------- */
function NarrativeTab() {
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 p-6 rounded-2xl neon-border">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-4 h-4 text-[color:var(--accent-primary)]" />
          <h3 className="text-xs uppercase tracking-widest font-mono dark:text-slate-400 text-slate-500">Generated Narrative</h3>
          <span className="chip ml-auto bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-3 h-3" /> 96% confidence
          </span>
        </div>
        <div className="max-w-none">
          {sampleNarrative.split('\n\n').map((p, i) => (
            <p key={i} className="dark:text-slate-300 text-slate-700 leading-relaxed mb-4 text-sm">{p}</p>
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <div className="p-5 rounded-2xl neon-border">
          <h3 className="text-xs uppercase tracking-widest font-mono dark:text-slate-400 text-slate-500 mb-3">Key Elements</h3>
          <ul className="space-y-2 text-sm">
            {['Motor M1 contactor', 'Sensor S1 input', 'E-stop circuit', 'Timer T1 (2s debounce)', 'Counter C1 batch'].map(k => (
              <li key={k} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent-primary)]" />
                {k}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-5 rounded-2xl neon-border">
          <h3 className="text-xs uppercase tracking-widest font-mono dark:text-slate-400 text-slate-500 mb-3">Safety States</h3>
          <div className="space-y-2">
            <StateRow color="#10B981" label="NORMAL_RUN" desc="All interlocks healthy" />
            <StateRow color="#F59E0B" label="BATCH_COMPLETE" desc="Awaiting operator ack" />
            <StateRow color="#EF4444" label="SAFE_STOP" desc="Manual reset required" />
          </div>
        </div>
      </div>
    </div>
  )
}

function StateRow({ color, label, desc }) {
  return (
    <div className="p-2.5 rounded-lg border" style={{ background: `${color}10`, borderColor: `${color}40` }}>
      <p className="text-xs font-mono" style={{ color }}>▸ {label}</p>
      <p className="text-[11px] dark:text-slate-400 text-slate-500 mt-0.5">{desc}</p>
    </div>
  )
}

/* ---------- Functional ---------- */
function FunctionalTab() {
  const { inputs, outputs } = ioConditions
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <IOPanel title="Input Conditions" items={inputs} color="#0EA5E9" activeWord="Active" />
      <IOPanel title="Output Conditions" items={outputs} color="#A855F7" activeWord="Energized" />
      <div className="md:col-span-2 p-5 rounded-2xl neon-border">
        <h3 className="text-xs uppercase tracking-widest font-mono dark:text-slate-400 text-slate-500 mb-4">State Transition Flow</h3>
        <div className="flex items-center justify-around flex-wrap gap-4">
          {['IDLE', 'INIT', 'RUN', 'BATCH_COMPLETE', 'SAFE_STOP'].map((s, i, arr) => {
            const colors = ['#64748B', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444']
            return (
              <div key={s} className="flex items-center gap-3">
                <div className="px-4 py-3 rounded-xl border text-center min-w-[120px]"
                     style={{ background: `${colors[i]}10`, borderColor: `${colors[i]}50` }}>
                  <p className="font-mono text-xs font-bold" style={{ color: colors[i] }}>{s}</p>
                </div>
                {i < arr.length - 1 && <ChevronRight className="w-5 h-5 dark:text-slate-500 text-slate-400" />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function IOPanel({ title, items, color, activeWord }) {
  return (
    <div className="p-5 rounded-2xl neon-border">
      <h3 className="text-xs uppercase tracking-widest font-mono mb-4 flex items-center gap-2"
          style={{ color }}>
        <span className="w-2 h-2 rounded-full" style={{ background: color }} />
        {title}
      </h3>
      <div className="space-y-2">
        {items.map(i => (
          <div key={i.tag} className="flex items-center justify-between p-3 rounded-lg dark:bg-white/[0.02] bg-slate-50/50 border dark:border-white/5 border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs" style={{ color }}>{i.tag}</span>
                <span className="text-sm font-medium">{i.name}</span>
              </div>
              <p className="text-[11px] dark:text-slate-500 text-slate-500 mt-0.5">{i.description}</p>
            </div>
            <span className={`chip ${i.state === activeWord
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
              : 'dark:bg-white/5 bg-slate-100 border dark:border-white/10 border-slate-200 dark:text-slate-400 text-slate-500'}`}>
              {i.state}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Config ---------- */
function ConfigTab() {
  return (
    <div className="space-y-4">
      <ConfigSection title="Timers" color="#F59E0B" rows={plcConfig.timers}
        cols={['Name','Type','Preset','Current','Usage']}
        map={r => [r.name, r.type, r.preset, r.current, r.usage]} />
      <ConfigSection title="Counters" color="#0EA5E9" rows={plcConfig.counters}
        cols={['Name','Type','Preset','Current','Usage']}
        map={r => [r.name, r.type, r.preset, r.current, r.usage]} />
      <ConfigSection title="Variables" color="#A855F7" rows={plcConfig.variables}
        cols={['Name','Type','Scope','Value']}
        map={r => [r.name, r.type, r.scope, r.value]} />
    </div>
  )
}

function ConfigSection({ title, color, rows, cols, map }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="rounded-2xl neon-border overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
              className="w-full flex items-center justify-between p-4 dark:hover:bg-white/[0.03] hover:bg-slate-50 transition-colors">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full" style={{ background: color }} />
          <h3 className="heading-display font-bold tracking-wider" style={{ color }}>{title}</h3>
          <span className="chip text-[10px]" style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
            {rows.length}
          </span>
        </div>
        <motion.span animate={{ rotate: open ? 0 : -90 }}>
          <ChevronDown className="w-4 h-4 dark:text-slate-400 text-slate-500" />
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-t dark:border-white/5 border-slate-200 dark:bg-white/[0.02] bg-slate-50/50">
                  {cols.map(c => (
                    <th key={c} className="text-left px-4 py-2.5 text-[11px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t dark:border-white/5 border-slate-200 dark:hover:bg-white/[0.02] hover:bg-slate-50 transition-colors">
                    {map(r).map((v, j) => (
                      <td key={j} className={`px-4 py-3 ${j === 0 ? 'font-mono font-semibold' : 'dark:text-slate-300 text-slate-700'}`}
                          style={j === 0 ? { color } : {}}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Insights ---------- */
function InsightsTab() {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {aiInsights.map((ins, i) => {
        const cfg = {
          warning:  { color: '#F59E0B', Icon: AlertTriangle, label: 'Warning' },
          info:     { color: '#0EA5E9', Icon: Sparkles, label: 'Info' },
          success:  { color: '#10B981', Icon: CheckCircle2, label: 'Verified' },
          critical: { color: '#EF4444', Icon: AlertTriangle, label: 'Critical' }
        }[ins.severity]
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                      className="p-5 rounded-2xl border" style={{ borderColor: cfg.color + '40' }}>
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                   style={{ background: cfg.color + '15' }}>
                <cfg.Icon className="w-5 h-5" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="chip text-[10px] uppercase font-mono"
                        style={{ background: cfg.color + '15', color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                    {cfg.label}
                  </span>
                </div>
                <p className="font-semibold mb-1" style={{ color: cfg.color }}>{ins.title}</p>
                <p className="text-sm dark:text-slate-400 text-slate-600 leading-relaxed">{ins.detail}</p>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

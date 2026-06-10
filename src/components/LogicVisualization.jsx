import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Workflow, Info, Play, Pause, RotateCcw, ChevronRight,
  ArrowRight, Cpu, AlertCircle, Lightbulb
} from 'lucide-react'

/* Detailed node data — each is clickable for an inline explanation */
const NODES = [
  { id: 1, x: 100, y: 200, w: 90, h: 56, label: 'I0.0', sub: 'Start_PB',   c: '#0EA5E9', type: 'input',
    title: 'Start Pushbutton',
    desc: 'Operator-actuated momentary contact. Initiates the start sequence when pressed by the operator.',
    detail: 'Normally Open (NO). Wired to digital input card slot 0. Edge-triggered detection prevents accidental restarts.' },
  { id: 2, x: 100, y: 320, w: 90, h: 56, label: 'I0.2', sub: 'E-Stop',     c: '#0EA5E9', type: 'input',
    title: 'Emergency Stop',
    desc: 'Safety-critical input. When inactive (mushroom button pressed), the entire system drops to SAFE_STOP within one scan.',
    detail: 'Normally Closed (NC) — fails safe. Per IEC 60204-1, this signal bypasses all other logic.' },
  { id: 3, x: 100, y: 440, w: 90, h: 56, label: 'I1.0', sub: 'Prox_S1',    c: '#0EA5E9', type: 'input',
    title: 'Proximity Sensor',
    desc: 'Detects presence of object on the conveyor. Required condition for motor start.',
    detail: 'Inductive sensor, 24VDC, 8mm sensing range. PNP output. Filters mechanical noise via 50ms hardware debounce.' },
  { id: 4, x: 320, y: 260, w: 100, h: 56, label: 'AND', sub: 'Logic Gate', c: '#A855F7', type: 'gate',
    title: 'AND Gate',
    desc: 'Combines Start_PB and E-Stop. Output is true only when both inputs are simultaneously asserted.',
    detail: 'Standard boolean AND. In ladder, this would be two contacts in series. Required condition: operator started + safety OK.' },
  { id: 5, x: 320, y: 420, w: 100, h: 56, label: 'TIMER T1', sub: '2000ms', c: '#F59E0B', type: 'timer',
    title: 'On-Delay Timer T1',
    desc: 'Debounces the start sequence. Waits for 2 seconds of stable input conditions before allowing motor start.',
    detail: 'TON type. Preset: 2000ms. Resets if inputs go false. Prevents nuisance starts from mechanical bounce or noise.' },
  { id: 6, x: 540, y: 340, w: 100, h: 56, label: 'LOGIC', sub: 'Block',    c: '#10B981', type: 'gate',
    title: 'Main Logic Block',
    desc: 'Aggregates all upstream conditions and routes the result to downstream outputs.',
    detail: 'Internal state machine. Holds latching memory for motor run state. Resets only on E-Stop or manual reset (I7).' },
  { id: 7, x: 760, y: 260, w: 90, h: 56, label: 'Q0.0', sub: 'Motor_M1',   c: '#10B981', type: 'output',
    title: 'Motor Contactor',
    desc: 'Energizes the main conveyor motor. Drops on any safety violation.',
    detail: 'Drives 24VDC contactor coil. Auxiliary contact feeds back as I1.3 for verification (anti-weld detection).' },
  { id: 8, x: 760, y: 420, w: 90, h: 56, label: 'Q0.1', sub: 'Lamp',       c: '#10B981', type: 'output',
    title: 'Status Lamp',
    desc: 'Indicator lamp for batch-complete state. Notifies operator that acknowledgement is required.',
    detail: 'Amber LED, 24VDC, low current draw. Blinks at 1Hz when in BATCH_COMPLETE state.' }
]

const EDGES = [[1,4],[2,4],[3,5],[4,6],[5,6],[6,7],[6,8]]

const EXECUTION_STEPS = [
  { n: 1, label: 'Read inputs', nodes: [1, 2, 3],
    desc: 'PLC samples all digital inputs at the start of the scan cycle.' },
  { n: 2, label: 'Evaluate AND gate', nodes: [4],
    desc: 'Combines Start_PB (I0.0) AND E-Stop (I0.2). Both must be true.' },
  { n: 3, label: 'Start Timer T1', nodes: [5],
    desc: 'If Prox_S1 is active, T1 begins counting from 0 toward 2000ms preset.' },
  { n: 4, label: 'Logic block evaluates', nodes: [6],
    desc: 'When AND result AND T1.DN are both true, logic block asserts motor enable.' },
  { n: 5, label: 'Energize outputs', nodes: [7, 8],
    desc: 'Motor M1 contactor closes; status lamp drives according to current state.' }
]

const LEGEND = [
  { type: 'input',  color: '#0EA5E9', label: 'Input (Sensor / Pushbutton)' },
  { type: 'gate',   color: '#A855F7', label: 'Logic Gate / Block' },
  { type: 'timer',  color: '#F59E0B', label: 'Timer / Counter' },
  { type: 'output', color: '#10B981', label: 'Output (Motor / Lamp / Valve)' }
]

export default function LogicVisualization() {
  const [selectedId, setSelectedId] = useState(7)  // start with Motor_M1
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(false)

  const selected = NODES.find(n => n.id === selectedId)

  /* Play execution walkthrough */
  const playSimulation = async () => {
    setPlaying(true)
    for (let i = 0; i < EXECUTION_STEPS.length; i++) {
      setActiveStep(i)
      await new Promise(r => setTimeout(r, 1500))
    }
    setPlaying(false)
  }

  const reset = () => { setPlaying(false); setActiveStep(0) }

  /* Highlight nodes that are part of current execution step */
  const activeNodeIds = EXECUTION_STEPS[activeStep]?.nodes || []
  const isNodeHighlighted = (id) => activeNodeIds.includes(id)

  return (
    <div className="space-y-4">
      {/* Top control bar */}
      <div className="rounded-2xl neon-border p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Workflow className="w-4 h-4 text-[color:var(--accent-primary)]" />
          <span className="text-xs font-mono uppercase tracking-widest dark:text-slate-300 text-slate-700">
            Interactive Logic Flow
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={playing ? () => setPlaying(false) : playSimulation}
            className="btn-neon text-xs py-1.5 px-3"
          >
            {playing ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Run Simulation</>}
          </button>
          <button
            onClick={reset}
            className="w-8 h-8 rounded-lg border dark:border-white/10 border-slate-200
                       hover:border-[color:var(--accent-primary)]
                       dark:text-slate-400 text-slate-500 flex items-center justify-center transition-all"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="rounded-xl neon-border p-3 flex flex-wrap gap-4 items-center">
        <span className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500">
          Legend
        </span>
        {LEGEND.map(l => (
          <div key={l.type} className="flex items-center gap-2">
            <span className="w-3 h-3 rounded border" style={{ background: l.color + '20', borderColor: l.color }} />
            <span className="text-[11px] dark:text-slate-300 text-slate-700">{l.label}</span>
          </div>
        ))}
        <div className="ml-auto text-[10px] font-mono dark:text-slate-500 text-slate-500">
          Click any node for details
        </div>
      </div>

      {/* Main diagram + side panel */}
      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        {/* Diagram */}
        <div className="rounded-2xl neon-border overflow-hidden">
          <div className="relative h-[560px] dark:bg-bg-deep/40 bg-slate-50/40">
            <div className="absolute inset-0 grid-bg opacity-40" />

            <svg viewBox="0 0 880 600" className="absolute inset-0 w-full h-full">
              <defs>
                <linearGradient id="edgeGrad2" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.6" />
                </linearGradient>
              </defs>

              {/* Edges */}
              {EDGES.map(([a, b], i) => {
                const na = NODES.find(n => n.id === a)
                const nb = NODES.find(n => n.id === b)
                const isActive = isNodeHighlighted(a) && isNodeHighlighted(b)
                return (
                  <g key={i}>
                    <line
                      x1={na.x + na.w / 2} y1={na.y}
                      x2={nb.x - nb.w / 2} y2={nb.y}
                      stroke={isActive ? '#10B981' : 'currentColor'}
                      strokeOpacity={isActive ? 1 : 0.3}
                      strokeWidth={isActive ? 2.5 : 1.5}
                      className="dark:text-slate-400 text-slate-400 transition-all"
                    />
                    {isActive && (
                      <motion.circle
                        r="5" fill="#10B981"
                        animate={{
                          cx: [na.x + na.w / 2, nb.x - nb.w / 2],
                          cy: [na.y, nb.y]
                        }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                    )}
                  </g>
                )
              })}

              {/* Nodes */}
              {NODES.map(n => {
                const isSelected = n.id === selectedId
                const isActive = isNodeHighlighted(n.id)
                return (
                  <motion.g
                    key={n.id}
                    onClick={() => setSelectedId(n.id)}
                    style={{ cursor: 'pointer' }}
                    whileHover={{ scale: 1.05 }}
                    animate={{ scale: isActive ? 1.08 : 1 }}
                  >
                    <rect
                      x={n.x - n.w / 2} y={n.y - n.h / 2}
                      width={n.w} height={n.h} rx={10}
                      fill={isActive ? n.c + '30' : isSelected ? n.c + '15' : 'transparent'}
                      stroke={n.c}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text
                      x={n.x} y={n.y - 4}
                      textAnchor="middle"
                      fontFamily="JetBrains Mono"
                      fontSize="12"
                      fontWeight="700"
                      fill={n.c}
                    >
                      {n.label}
                    </text>
                    <text
                      x={n.x} y={n.y + 12}
                      textAnchor="middle"
                      fontFamily="Space Grotesk"
                      fontSize="10"
                      className="dark:fill-slate-300 fill-slate-600"
                    >
                      {n.sub}
                    </text>
                  </motion.g>
                )
              })}
            </svg>
          </div>
        </div>

        {/* Side panel: node details */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedId}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl neon-border p-5 h-fit"
            style={{ borderColor: selected.c + '40' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center font-mono font-bold text-xs"
                   style={{ background: selected.c + '15', color: selected.c, border: `1px solid ${selected.c}50` }}>
                {selected.label}
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-500 text-slate-500">
                  {selected.type}
                </p>
                <p className="heading-display font-bold text-sm" style={{ color: selected.c }}>
                  {selected.title}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 mb-1.5">
                  What it does
                </p>
                <p className="text-xs dark:text-slate-300 text-slate-700 leading-relaxed">
                  {selected.desc}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 mb-1.5">
                  Engineering Notes
                </p>
                <p className="text-xs dark:text-slate-400 text-slate-600 leading-relaxed">
                  {selected.detail}
                </p>
              </div>

              <div className="pt-3 border-t dark:border-white/5 border-slate-200">
                <button
                  onClick={() => {
                    const i = NODES.findIndex(n => n.id === selectedId)
                    setSelectedId(NODES[(i + 1) % NODES.length].id)
                  }}
                  className="w-full text-[11px] font-mono dark:text-slate-300 text-slate-700
                             hover:text-[color:var(--accent-primary)] flex items-center justify-center gap-1 py-1"
                >
                  Next node <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Execution walkthrough */}
      <div className="rounded-2xl neon-border p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <h3 className="heading-display font-bold text-sm">Execution Walkthrough</h3>
            </div>
            <p className="text-xs dark:text-slate-400 text-slate-500 mt-0.5">
              Step-by-step trace of one PLC scan cycle
            </p>
          </div>
          <span className="text-[11px] font-mono dark:text-slate-400 text-slate-500">
            Step {activeStep + 1} of {EXECUTION_STEPS.length}
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1 rounded-full dark:bg-white/5 bg-slate-200 mb-4 overflow-hidden">
          <motion.div
            className="h-full bg-accent-gradient"
            animate={{ width: `${((activeStep + 1) / EXECUTION_STEPS.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Step cards */}
        <div className="grid md:grid-cols-5 gap-3">
          {EXECUTION_STEPS.map((step, i) => {
            const isActive = i === activeStep
            const isPast = i < activeStep
            return (
              <button
                key={i}
                onClick={() => setActiveStep(i)}
                className={`p-3 rounded-xl text-left border transition-all
                            ${isActive
                              ? 'border-[color:var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.08)] -translate-y-0.5'
                              : isPast
                                ? 'border-emerald-500/30 bg-emerald-500/5'
                                : 'dark:border-white/5 border-slate-200 dark:bg-white/[0.02] bg-slate-50/50 hover:border-slate-300 dark:hover:border-white/15'}`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
                                    ${isActive
                                      ? 'bg-[color:var(--accent-primary)] text-white'
                                      : isPast
                                        ? 'bg-emerald-500 text-white'
                                        : 'dark:bg-white/10 bg-slate-200 dark:text-slate-400 text-slate-500'}`}>
                    {step.n}
                  </span>
                  <span className="text-[11px] font-mono font-semibold dark:text-slate-200 text-slate-800">
                    {step.label}
                  </span>
                </div>
                <p className="text-[11px] dark:text-slate-400 text-slate-600 leading-snug">
                  {step.desc}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

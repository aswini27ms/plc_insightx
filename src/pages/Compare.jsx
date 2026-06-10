import { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GitCompareArrows, ArrowLeftRight, Plus, Minus, Edit3, Check,
  AlertTriangle, ShieldAlert, Cpu, FileText, Network, ChevronRight,
  TrendingUp, Sparkles, Library, UploadCloud, Loader2, X, FileCheck2
} from 'lucide-react'
import { recentFiles, fileTypes } from '../data/mockData'

/* ──────────────────────────────────────────────
   Mock diff (same as before — keeps the demo rich
   regardless of which two files are picked)
   ────────────────────────────────────────────── */
const buildDiff = () => ({
  summary: {
    added: 3, removed: 2, modified: 5, unchanged: 14,
    compatibility: 84, criticalChanges: 1,
    scanTimeDelta: '+0.4ms', safetyImpact: 'Low'
  },
  timers: [
    { name: 'T1', status: 'modified', oldValue: '2000ms (TON)',  newValue: '1500ms (TON)', usage: 'Motor start debounce',     risk: 'low'  },
    { name: 'T2', status: 'unchanged', oldValue: '500ms (TOF)',   newValue: '500ms (TOF)',  usage: 'Output hold delay',        risk: 'none' },
    { name: 'T3', status: 'removed',   oldValue: '15000ms (TON)', newValue: null,            usage: 'Cycle timeout watchdog',  risk: 'high' },
    { name: 'T4', status: 'added',     oldValue: null,            newValue: '800ms (TOF)',  usage: 'Solenoid de-energize',     risk: 'low'  }
  ],
  counters: [
    { name: 'C1', status: 'modified',  oldValue: 'CTU preset=50', newValue: 'CTU preset=100', usage: 'Batch counter',      risk: 'medium' },
    { name: 'C2', status: 'unchanged', oldValue: 'CTD preset=10', newValue: 'CTD preset=10',  usage: 'Reject downcounter', risk: 'none'   }
  ],
  variables: [
    { name: 'batch_size',       status: 'modified',  oldValue: 'INT = 50',         newValue: 'INT = 100',       scope: 'Global' },
    { name: 'cycle_active',     status: 'unchanged', oldValue: 'BOOL = TRUE',      newValue: 'BOOL = TRUE',     scope: 'Global' },
    { name: 'production_count', status: 'unchanged', oldValue: 'DINT = 14823',     newValue: 'DINT = 14823',    scope: 'Global' },
    { name: 'fault_code',       status: 'removed',   oldValue: 'WORD = 16#0000',   newValue: null,              scope: 'Global' },
    { name: 'reject_rate',      status: 'added',     oldValue: null,               newValue: 'REAL = 0.02',     scope: 'Global' },
    { name: 'shift_id',         status: 'added',     oldValue: null,               newValue: 'STRING = "DAY"',  scope: 'Global' }
  ],
  inputs: [
    { tag: 'I0.0', status: 'unchanged', name: 'Start_PB',  desc: 'Operator start' },
    { tag: 'I0.2', status: 'unchanged', name: 'EStop',     desc: 'Emergency stop' },
    { tag: 'I1.0', status: 'unchanged', name: 'Prox_S1',   desc: 'Conveyor proximity' },
    { tag: 'I1.4', status: 'unchanged', name: 'Safety_K1', desc: 'Safety relay feedback' },
    { tag: 'I2.3', status: 'added',     name: 'Temp_OK',   desc: 'Temperature within range (NEW)' }
  ],
  outputs: [
    { tag: 'Q0.0', status: 'unchanged', name: 'Motor_M1',       desc: 'Conveyor motor' },
    { tag: 'Q0.1', status: 'unchanged', name: 'Lamp_Indicator', desc: 'Batch complete lamp' },
    { tag: 'Q0.2', status: 'modified',  name: 'Solenoid_V1',    desc: 'Diverter valve (timing changed)' }
  ],
  risks: [
    { severity: 'critical', title: 'Watchdog Timer T3 removed', detail: 'The 15-second cycle watchdog has been removed. Without this safeguard, a stalled scan cycle will not trigger SAFE_STOP automatically.', recommendation: 'Re-add T3 or wire equivalent watchdog logic before deployment.' },
    { severity: 'warning',  title: 'Batch size doubled (50 → 100)', detail: 'Counter C1 preset doubled. Mechanical capacity of the downstream buffer must be re-verified.', recommendation: 'Validate buffer queue length with the new batch size during commissioning.' },
    { severity: 'warning',  title: 'Motor start debounce shortened (2s → 1.5s)', detail: 'T1 debounce reduced by 25%. May trigger false starts on noisy installations.', recommendation: 'Monitor false-start frequency during the first production shift.' },
    { severity: 'info',     title: 'New temperature interlock I2.3', detail: 'A new input dependency was added for thermal protection.', recommendation: 'Confirm the sensor is wired and pulled-up correctly before energizing.' }
  ]
})

const TABS = [
  { id: 'summary',   label: 'Summary',         icon: TrendingUp },
  { id: 'config',    label: 'Configuration',   icon: Cpu },
  { id: 'io',        label: 'I/O Mapping',     icon: Network },
  { id: 'narrative', label: 'Narrative',       icon: FileText },
  { id: 'risk',      label: 'Risk Assessment', icon: ShieldAlert }
]

const STATUS = {
  added:     { color: '#10B981', label: 'Added',     bg: 'bg-emerald-500/8',  border: 'border-emerald-500/30', Icon: Plus },
  removed:   { color: '#EF4444', label: 'Removed',   bg: 'bg-red-500/8',      border: 'border-red-500/30',     Icon: Minus },
  modified:  { color: '#F59E0B', label: 'Modified',  bg: 'bg-amber-500/8',    border: 'border-amber-500/30',   Icon: Edit3 },
  unchanged: { color: '#64748B', label: 'Unchanged', bg: 'dark:bg-white/[0.02] bg-slate-50/50', border: 'dark:border-white/5 border-slate-200', Icon: Check }
}

/* Helper: build a "parsed file" object from a real File */
const fileFromUpload = (rawFile, slot) => {
  const ext = '.' + (rawFile.name.split('.').pop() || '').toLowerCase()
  const ft = fileTypes.find(t => t.ext === ext) || fileTypes[1]
  return {
    id: `upload-${slot}-${Date.now()}`,
    name: rawFile.name,
    size: (rawFile.size / 1024).toFixed(1) + ' KB',
    type: ft.id,
    date: 'Just now',
    accuracy: 92 + Math.floor(Math.random() * 7), // 92–98%
    uploaded: true
  }
}

export default function Compare() {
  /* Track both library selection AND uploaded override per slot */
  const [fileAId, setFileAId]           = useState(recentFiles[0].id)
  const [fileBId, setFileBId]           = useState(recentFiles[1].id)
  const [uploadedA, setUploadedA]       = useState(null)
  const [uploadedB, setUploadedB]       = useState(null)
  const [tab, setTab]                   = useState('summary')

  /* Resolved files (uploaded wins over library selection) */
  const fileA = uploadedA || recentFiles.find(f => f.id === fileAId)
  const fileB = uploadedB || recentFiles.find(f => f.id === fileBId)
  const diff  = useMemo(() => buildDiff(), [fileA?.id, fileB?.id])

  const swap = () => {
    const ta = uploadedA, tid = fileAId
    setUploadedA(uploadedB); setFileAId(fileBId)
    setUploadedB(ta);        setFileBId(tid)
  }

  return (
    <div className="page-fade-in p-6 lg:p-8 space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
          <GitCompareArrows className="w-3.5 h-3.5" /> Differential Analysis
        </p>
        <h1 className="heading-display text-3xl lg:text-4xl font-bold">
          Compare <span className="text-gradient">Programs</span>
        </h1>
        <p className="dark:text-slate-400 text-slate-500 mt-2 text-sm">
          Pick from your library or upload a fresh file in either slot — we'll diff the two.
        </p>
      </div>

      {/* File pickers */}
      <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
        <FilePicker
          label="Original (A)"
          color="#0EA5E9"
          slot="a"
          file={fileA}
          libraryId={fileAId}
          onSelectLibrary={(id) => { setFileAId(id); setUploadedA(null) }}
          uploaded={uploadedA}
          onUpload={(f) => setUploadedA(f)}
          onClearUpload={() => setUploadedA(null)}
          options={recentFiles.filter(f => f.id !== fileBId || uploadedB)}
        />

        <button
          onClick={swap}
          className="self-stretch md:self-center w-full md:w-12 h-12 rounded-xl border dark:border-white/10 border-slate-200
                     hover:border-[color:var(--accent-primary)] dark:text-slate-400 text-slate-500
                     hover:text-[color:var(--accent-primary)]
                     flex items-center justify-center transition-all hover:rotate-180"
          title="Swap A ↔ B"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <FilePicker
          label="Modified (B)"
          color="#A855F7"
          slot="b"
          file={fileB}
          libraryId={fileBId}
          onSelectLibrary={(id) => { setFileBId(id); setUploadedB(null) }}
          uploaded={uploadedB}
          onUpload={(f) => setUploadedB(f)}
          onClearUpload={() => setUploadedB(null)}
          options={recentFiles.filter(f => f.id !== fileAId || uploadedA)}
        />
      </div>

      {/* Stat strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatPill label="Compatibility" value={`${diff.summary.compatibility}%`} color="#10B981" icon={Check} />
        <StatPill label="Added"     value={diff.summary.added}     color="#10B981" icon={Plus}   />
        <StatPill label="Removed"   value={diff.summary.removed}   color="#EF4444" icon={Minus}  />
        <StatPill label="Modified"  value={diff.summary.modified}  color="#F59E0B" icon={Edit3}  />
        <StatPill label="Critical"  value={diff.summary.criticalChanges} color="#EF4444" icon={AlertTriangle} pulse />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl glass overflow-x-auto">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap
                        ${tab === t.id
                          ? 'bg-[rgba(var(--accent-primary-rgb),0.10)] text-[color:var(--accent-primary)] border border-[rgba(var(--accent-primary-rgb),0.30)]'
                          : 'border border-transparent dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900'}`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'summary'   && <SummaryTab diff={diff} />}
          {tab === 'config'    && <ConfigTab diff={diff} />}
          {tab === 'io'        && <IOTab diff={diff} />}
          {tab === 'narrative' && <NarrativeTab fileA={fileA} fileB={fileB} />}
          {tab === 'risk'      && <RiskTab diff={diff} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════
   FILE PICKER — now supports library + upload modes
   ════════════════════════════════════════════════════════════ */
function FilePicker({
  label, color, slot, file, libraryId, onSelectLibrary,
  uploaded, onUpload, onClearUpload, options
}) {
  // Open in 'upload' mode automatically if an uploaded file is present
  const [mode, setMode] = useState(uploaded ? 'upload' : 'library')
  const [parsing, setParsing] = useState(false)
  const [parseStage, setParseStage] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (uploaded) setMode('upload')
  }, [uploaded])

  const PARSE_STAGES = ['Uploading', 'Parsing IEC syntax', 'Extracting logic', 'Ready']

  const handleFiles = (fileList) => {
    const f = fileList?.[0]
    if (!f) return
    const parsed = fileFromUpload(f, slot)

    setParsing(true); setParseStage(0)
    // Simulate parse pipeline
    const id = setInterval(() => {
      setParseStage(s => {
        if (s >= PARSE_STAGES.length - 1) {
          clearInterval(id)
          setParsing(false)
          onUpload(parsed)
          return s
        }
        return s + 1
      })
    }, 450)
  }

  const onDrop = (e) => {
    e.preventDefault(); setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  const isUploaded = !!uploaded

  return (
    <div className="neon-border p-4">
      {/* Header row: label + mode toggle */}
      <div className="flex items-center justify-between mb-3 gap-2">
        <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color }}>
          {label}
        </span>
        <div className="flex gap-0.5 p-0.5 rounded-md dark:bg-white/[0.04] bg-slate-100
                         border dark:border-white/5 border-slate-200">
          <ModeBtn
            active={mode === 'library'}
            onClick={() => { setMode('library'); if (uploaded) onClearUpload() }}
            icon={Library}
            label="Library"
          />
          <ModeBtn
            active={mode === 'upload'}
            onClick={() => setMode('upload')}
            icon={UploadCloud}
            label="Upload"
          />
        </div>
      </div>

      {/* Body — mode-dependent */}
      <AnimatePresence mode="wait">
        {mode === 'library' ? (
          <motion.div
            key="lib"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <select
              value={libraryId}
              onChange={e => onSelectLibrary(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-lg bg-white/[0.04] border border-white/10 outline-none
                         text-sm font-semibold cursor-pointer"
            >
              {options.map(o => (
                <option key={o.id} value={o.id}>{o.name} · {o.type}</option>
              ))}
            </select>
          </motion.div>
        ) : (
          <motion.div
            key="up"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".ld,.st,.fbd,.sfc,.il,.txt,.xml"
              onChange={e => handleFiles(e.target.files)}
              className="hidden"
            />

            {parsing ? (
              <ParsingView stage={parseStage} stages={PARSE_STAGES} color={color} />
            ) : isUploaded ? (
              <UploadedView file={uploaded} color={color}
                            onClear={() => { onClearUpload(); inputRef.current && (inputRef.current.value = '') }}
                            onReplace={() => inputRef.current?.click()} />
            ) : (
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                className={`flex flex-col items-center justify-center text-center p-4 rounded-lg
                            border-2 border-dashed cursor-pointer transition-all h-[88px]
                            ${dragOver
                              ? 'border-[color:var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.05)]'
                              : 'dark:border-white/10 border-slate-300 hover:border-slate-400 dark:hover:border-white/30'}`}
              >
                <UploadCloud className="w-5 h-5 mb-1" style={{ color }} />
                <p className="text-xs font-medium">Drop file or click</p>
                <p className="text-[10px] font-mono dark:text-slate-500 text-slate-500 mt-0.5">
                  .ST · .LD · .FBD · .SFC · .IL
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* File metadata footer */}
      <div className="flex items-center gap-3 mt-3 text-[11px] font-mono dark:text-slate-500 text-slate-500">
        <span>{file.size}</span>
        <span>·</span>
        <span>{file.date}</span>
        <span>·</span>
        <span className="text-emerald-600 dark:text-emerald-400">{file.accuracy}%</span>
        {isUploaded && (
          <>
            <span>·</span>
            <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <FileCheck2 className="w-3 h-3" /> Just uploaded
            </span>
          </>
        )}
      </div>
    </div>
  )
}

function ModeBtn({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all
                  ${active
                    ? 'bg-[color:var(--accent-primary)] text-white'
                    : 'dark:text-slate-400 text-slate-500 hover:dark:text-white hover:text-slate-900'}`}
    >
      <Icon className="w-3 h-3" />
      {label}
    </button>
  )
}

function ParsingView({ stage, stages, color }) {
  const pct = ((stage + 1) / stages.length) * 100
  return (
    <div className="p-3 rounded-lg dark:bg-white/[0.03] bg-slate-50 border dark:border-white/5 border-slate-200">
      <div className="flex items-center gap-2 mb-2">
        <Loader2 className="w-4 h-4 animate-spin" style={{ color }} />
        <motion.span
          key={stage}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-mono"
          style={{ color }}
        >
          {stages[stage]}...
        </motion.span>
        <span className="ml-auto text-[10px] font-mono dark:text-slate-500 text-slate-500">
          {Math.round(pct)}%
        </span>
      </div>
      <div className="h-1 rounded-full dark:bg-white/5 bg-slate-200 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35 }}
        />
      </div>
    </div>
  )
}

function UploadedView({ file, color, onClear, onReplace }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-3 rounded-lg border flex items-center gap-3"
      style={{ background: color + '10', borderColor: color + '40' }}
    >
      <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
           style={{ background: color + '20', color }}>
        <FileCheck2 className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{file.name}</p>
        <p className="text-[10px] font-mono dark:text-slate-400 text-slate-500">
          {file.type} · parsed
        </p>
      </div>
      <div className="flex gap-1 shrink-0">
        <button
          onClick={onReplace}
          className="w-7 h-7 rounded-md border dark:border-white/10 border-slate-200
                     hover:border-[color:var(--accent-primary)] dark:text-slate-400 text-slate-500
                     hover:text-[color:var(--accent-primary)]
                     flex items-center justify-center transition-all"
          title="Replace"
        >
          <UploadCloud className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onClear}
          className="w-7 h-7 rounded-md border dark:border-white/10 border-slate-200
                     hover:border-red-500 hover:text-red-500
                     dark:text-slate-400 text-slate-500 flex items-center justify-center transition-all"
          title="Remove"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  )
}

/* ════════════════════════════════════════════════════════════
   Shared StatPill
   ════════════════════════════════════════════════════════════ */
function StatPill({ label, value, color, icon: Icon, pulse }) {
  return (
    <div className="neon-border p-3 flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${pulse ? 'animate-pulse' : ''}`}
           style={{ background: `${color}15`, color }}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 truncate">{label}</p>
        <p className="heading-display text-xl font-bold" style={{ color }}>{value}</p>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════════════
   TABS (Summary / Config / IO / Narrative / Risk)
   Unchanged from previous version
   ════════════════════════════════════════════════════════════ */
function SummaryTab({ diff }) {
  const s = diff.summary
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="neon-border p-5">
        <h3 className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 mb-4">
          Compatibility Score
        </h3>
        <div className="relative w-32 h-32 mx-auto">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor"
                    strokeOpacity="0.1" strokeWidth="10" className="dark:text-white text-slate-300" />
            <motion.circle
              cx="60" cy="60" r="50" fill="none"
              stroke="url(#compGrad)" strokeWidth="10" strokeLinecap="round"
              strokeDasharray={314}
              initial={{ strokeDashoffset: 314 }}
              animate={{ strokeDashoffset: 314 - (s.compatibility / 100) * 314 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
            <defs>
              <linearGradient id="compGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#0EA5E9" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="heading-display text-3xl font-bold text-gradient">{s.compatibility}%</p>
            <p className="text-[9px] font-mono uppercase text-slate-500">Compatible</p>
          </div>
        </div>
        <p className="text-xs dark:text-slate-400 text-slate-500 text-center mt-4">
          {s.compatibility >= 90 ? 'Excellent compatibility — safe migration path.' :
           s.compatibility >= 75 ? 'Good compatibility — review changes carefully.' :
                                   'Significant changes — full re-validation required.'}
        </p>
      </div>

      <div className="neon-border p-5 lg:col-span-2">
        <h3 className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 mb-4">
          Change Breakdown
        </h3>
        <div className="space-y-3">
          {[
            { label: 'Unchanged elements', value: s.unchanged, max: 24, color: '#64748B' },
            { label: 'Modified elements',  value: s.modified,  max: 24, color: '#F59E0B' },
            { label: 'Added elements',     value: s.added,     max: 24, color: '#10B981' },
            { label: 'Removed elements',   value: s.removed,   max: 24, color: '#EF4444' }
          ].map(row => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="dark:text-slate-300 text-slate-700">{row.label}</span>
                <span className="font-mono font-semibold" style={{ color: row.color }}>{row.value}</span>
              </div>
              <div className="h-2 rounded-full dark:bg-white/[0.05] bg-slate-100 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(row.value / row.max) * 100}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full"
                  style={{ background: row.color }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t dark:border-white/5 border-slate-200">
          <Stat title="Scan Time Δ"     value={s.scanTimeDelta}   color="#F59E0B" />
          <Stat title="Safety Impact"   value={s.safetyImpact}    color="#10B981" />
          <Stat title="Critical Issues" value={s.criticalChanges} color="#EF4444" />
        </div>
      </div>

      <div className="neon-border p-5 lg:col-span-3">
        <h3 className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 mb-4">
          Top Changes
        </h3>
        <div className="grid md:grid-cols-3 gap-3">
          {diff.risks.slice(0, 3).map((r, i) => {
            const cfg = {
              critical: { color: '#EF4444', label: 'Critical', Icon: AlertTriangle },
              warning:  { color: '#F59E0B', label: 'Warning',  Icon: AlertTriangle },
              info:     { color: '#0EA5E9', label: 'Info',     Icon: Sparkles }
            }[r.severity]
            return (
              <div key={i} className="p-4 rounded-xl border" style={{ borderColor: cfg.color + '40' }}>
                <div className="flex items-center gap-2 mb-2">
                  <cfg.Icon className="w-4 h-4" style={{ color: cfg.color }} />
                  <span className="chip text-[10px]" style={{ background: cfg.color + '15', color: cfg.color }}>
                    {cfg.label}
                  </span>
                </div>
                <p className="font-semibold text-sm mb-1">{r.title}</p>
                <p className="text-[11px] dark:text-slate-400 text-slate-500 leading-relaxed line-clamp-3">{r.detail}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Stat({ title, value, color }) {
  return (
    <div>
      <p className="text-[10px] font-mono uppercase dark:text-slate-500 text-slate-500">{title}</p>
      <p className="text-base font-bold mt-0.5" style={{ color }}>{value}</p>
    </div>
  )
}

function ConfigTab({ diff }) {
  return (
    <div className="space-y-5">
      <DiffSection title="Timers"    color="#F59E0B" rows={diff.timers}    cols={['Name', 'Original (A)', 'Modified (B)', 'Usage']} format={r => [r.name, r.oldValue ?? '—', r.newValue ?? '—', r.usage]} />
      <DiffSection title="Counters"  color="#0EA5E9" rows={diff.counters}  cols={['Name', 'Original (A)', 'Modified (B)', 'Usage']} format={r => [r.name, r.oldValue, r.newValue, r.usage]} />
      <DiffSection title="Variables" color="#A855F7" rows={diff.variables} cols={['Name', 'Original (A)', 'Modified (B)', 'Scope']} format={r => [r.name, r.oldValue ?? '—', r.newValue ?? '—', r.scope]} />
    </div>
  )
}

function DiffSection({ title, color, rows, cols, format }) {
  return (
    <div className="rounded-2xl neon-border overflow-hidden">
      <div className="px-5 py-3 border-b dark:border-white/5 border-slate-200 flex items-center gap-3
                       dark:bg-white/[0.02] bg-slate-50/50">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
        <h3 className="heading-display text-sm font-bold tracking-wider" style={{ color }}>
          {title.toUpperCase()}
        </h3>
        <span className="text-[11px] font-mono dark:text-slate-500 text-slate-500 ml-auto">
          {rows.length} entries
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="dark:bg-white/[0.02] bg-slate-50">
              <th className="w-10"></th>
              {cols.map(c => (
                <th key={c} className="text-left px-4 py-2.5 text-[10px] font-mono uppercase tracking-widest
                                        dark:text-slate-400 text-slate-500 font-semibold">{c}</th>
              ))}
              <th className="w-32 text-left px-4 py-2.5 text-[10px] font-mono uppercase tracking-widest
                              dark:text-slate-400 text-slate-500 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const s = STATUS[row.status]
              const cells = format(row)
              return (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className={`border-t dark:border-white/5 border-slate-200 ${s.bg}`}
                >
                  <td className="px-3 py-3">
                    <div className="w-6 h-6 rounded-md flex items-center justify-center"
                         style={{ background: s.color + '20', color: s.color }}>
                      <s.Icon className="w-3 h-3" />
                    </div>
                  </td>
                  {cells.map((v, j) => (
                    <td key={j} className={`px-4 py-3 ${
                      j === 0 ? 'font-mono font-semibold' :
                      j === 1 && row.status === 'removed' ? 'line-through opacity-60' :
                      j === 2 && row.status === 'added' ? 'font-semibold' :
                      'dark:text-slate-300 text-slate-700'
                    }`} style={j === 0 ? { color: row.status !== 'unchanged' ? s.color : undefined } : {}}>
                      {v}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <span className="chip text-[10px]"
                          style={{ background: s.color + '15', color: s.color, border: `1px solid ${s.color}30` }}>
                      {s.label}
                    </span>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function IOTab({ diff }) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <IODiff title="Inputs"  color="#0EA5E9" items={diff.inputs} />
      <IODiff title="Outputs" color="#A855F7" items={diff.outputs} />
    </div>
  )
}

function IODiff({ title, color, items }) {
  return (
    <div className="neon-border p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: color }} />
          <h3 className="heading-display font-bold tracking-wider" style={{ color }}>
            {title.toUpperCase()}
          </h3>
        </div>
        <span className="text-[11px] font-mono dark:text-slate-500 text-slate-500">{items.length} signals</span>
      </div>
      <div className="space-y-2">
        {items.map((io, i) => {
          const s = STATUS[io.status]
          return (
            <motion.div
              key={io.tag}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`p-3 rounded-lg border flex items-center gap-3 ${s.bg} ${s.border}`}
            >
              <div className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                   style={{ background: s.color + '20', color: s.color }}>
                <s.Icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs" style={{ color }}>{io.tag}</span>
                  <span className="text-sm font-medium">{io.name}</span>
                </div>
                <p className="text-[11px] dark:text-slate-500 text-slate-500 truncate">{io.desc}</p>
              </div>
              <span className="chip text-[10px] shrink-0"
                    style={{ background: s.color + '15', color: s.color, border: `1px solid ${s.color}30` }}>
                {s.label}
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

function NarrativeTab({ fileA, fileB }) {
  const A = `Motor M1 starts when proximity sensor S1 detects an object on the conveyor and the emergency-stop circuit remains inactive. After a **2-second debounce** by timer T1, the system asserts output Q1 (motor contactor) and increments counter C1.

Once counter C1 reaches the configured batch size (default: **50**), the system de-energizes Q1, transitions to BATCH_COMPLETE, and signals the indicator lamp for operator acknowledgement.

If safety relay K1 opens at any point, the program immediately drops all outputs and enters SAFE_STOP, requiring a manual reset via input I7. Watchdog timer T3 (**15s**) forces SAFE_STOP if a cycle exceeds the maximum permitted duration.`

  const B = `Motor M1 starts when proximity sensor S1 detects an object on the conveyor, the emergency-stop circuit remains inactive, **and temperature input I2.3 is healthy**. After a **1.5-second debounce** by timer T1, the system asserts output Q1 (motor contactor) and increments counter C1.

Once counter C1 reaches the configured batch size (default: **100**), the system de-energizes Q1, transitions to BATCH_COMPLETE, and signals the indicator lamp for operator acknowledgement. The diverter valve V1 is then de-energized with an **800ms hold delay** via new timer T4.

If safety relay K1 opens at any point, the program immediately drops all outputs and enters SAFE_STOP, requiring a manual reset via input I7. **The cycle watchdog has been removed in this revision.**`

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <NarrativeCard title="Original (A)" file={fileA} text={A} color="#0EA5E9" />
      <NarrativeCard title="Modified (B)" file={fileB} text={B} color="#A855F7" highlight />
    </div>
  )
}

function NarrativeCard({ title, file, text, color, highlight }) {
  const renderText = (txt) =>
    txt.split('\n\n').map((para, i) => (
      <p key={i} className="text-sm leading-relaxed dark:text-slate-300 text-slate-700 mb-4 last:mb-0">
        {para.split('**').map((chunk, j) =>
          j % 2 === 1 ? <strong key={j} className={highlight ? 'text-amber-500 dark:text-amber-400' : 'dark:text-white text-slate-900'}>{chunk}</strong>
                      : <span key={j}>{chunk}</span>
        )}
      </p>
    ))
  return (
    <div className="neon-border p-5">
      <div className="flex items-center justify-between mb-4 pb-3 border-b dark:border-white/5 border-slate-200">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color }}>{title}</p>
          <p className="text-sm font-semibold mt-0.5">{file.name}</p>
        </div>
        <span className="chip text-[10px]" style={{ background: color + '15', color, border: `1px solid ${color}30` }}>
          {file.type}
        </span>
      </div>
      {renderText(text)}
    </div>
  )
}

function RiskTab({ diff }) {
  const order = { critical: 0, warning: 1, info: 2 }
  const sorted = [...diff.risks].sort((a, b) => order[a.severity] - order[b.severity])
  return (
    <div className="space-y-3">
      {sorted.map((r, i) => {
        const cfg = {
          critical: { color: '#EF4444', label: 'Critical Risk',  Icon: AlertTriangle },
          warning:  { color: '#F59E0B', label: 'Warning',        Icon: AlertTriangle },
          info:     { color: '#0EA5E9', label: 'Informational',  Icon: Sparkles }
        }[r.severity]
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-2xl border p-5"
            style={{ borderColor: cfg.color + '40', background: cfg.color + '06' }}
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                   style={{ background: cfg.color + '20', color: cfg.color }}>
                <cfg.Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="chip text-[10px] uppercase font-mono"
                        style={{ background: cfg.color + '15', color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                    {cfg.label}
                  </span>
                </div>
                <p className="font-semibold mb-1" style={{ color: cfg.color }}>{r.title}</p>
                <p className="text-sm dark:text-slate-300 text-slate-700 leading-relaxed mb-3">{r.detail}</p>
                <div className="mt-3 p-3 rounded-lg dark:bg-white/[0.03] bg-white/60 border dark:border-white/5 border-slate-200">
                  <p className="text-[10px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" /> Recommendation
                  </p>
                  <p className="text-sm dark:text-slate-300 text-slate-700 leading-relaxed">{r.recommendation}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
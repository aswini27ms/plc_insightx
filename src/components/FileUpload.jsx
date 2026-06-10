import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UploadCloud, FileCode2, GitBranch, Workflow, Cpu, TerminalSquare,
  CheckCircle2, X, Beaker, Cog, ShieldCheck
} from 'lucide-react'
import { fileTypes } from '../data/mockData'

const iconMap = { LD: GitBranch, ST: FileCode2, FBD: Workflow, SFC: Cpu, IL: TerminalSquare }
const stages = ['Uploading', 'Parsing', 'Extracting Logic', 'Generating Narrative', 'Completed']

const SAMPLE_PROGRAMS = [
  {
    name: 'conveyor_control.st',
    title: 'Conveyor Control System',
    desc: 'Motor start/stop with proximity sensor, debounce timer, and emergency stop chain',
    type: 'ST',
    color: '#A855F7',
    size: '24.6 KB',
    icon: Cog,
    tags: ['Motor', 'Timer', 'E-Stop']
  },
  {
    name: 'batch_counter.ld',
    title: 'Batch Counter Logic',
    desc: 'Increment counter on each part detected. Triggers BATCH_COMPLETE at preset value.',
    type: 'LD',
    color: '#0EA5E9',
    size: '8.2 KB',
    icon: Beaker,
    tags: ['Counter', 'Sensor', 'State Machine']
  },
  {
    name: 'safety_interlock.fbd',
    title: 'Safety Interlock System',
    desc: 'Multi-channel safety relay logic with watchdog timer and manual reset',
    type: 'FBD',
    color: '#10B981',
    size: '15.4 KB',
    icon: ShieldCheck,
    tags: ['Safety', 'Interlock', 'Watchdog']
  }
]

export default function FileUpload() {
  const [dragOver, setDragOver] = useState(false)
  const [files, setFiles] = useState([])
  const inputRef = useRef(null)

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleFiles = (fileList) => {
    const list = Array.from(fileList).slice(0, 5)
    const newOnes = list.map((f, i) => {
      const ext = '.' + (f.name.split('.').pop() || '').toLowerCase()
      const ft = fileTypes.find(t => t.ext === ext) || fileTypes[1]
      return {
        id: Date.now() + i,
        name: f.name,
        size: (f.size / 1024).toFixed(1) + ' KB',
        type: ft.id,
        color: ft.color,
        stage: 0,
        time: new Date().toLocaleTimeString()
      }
    })
    setFiles(prev => [...newOnes, ...prev])
  }

  const loadSample = (sample) => {
    setFiles(prev => [{
      id: Date.now(),
      name: sample.name,
      size: sample.size,
      type: sample.type,
      color: sample.color,
      stage: 0,
      time: new Date().toLocaleTimeString()
    }, ...prev])
  }

  useEffect(() => {
    const id = setInterval(() => {
      setFiles(prev => prev.map(f => (f.stage < stages.length - 1 ? { ...f, stage: f.stage + 1 } : f)))
    }, 1200)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="space-y-6">
      {/* File type cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {fileTypes.map((ft, i) => {
          const Icon = iconMap[ft.id]
          return (
            <motion.div
              key={ft.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -3 }}
              className="p-4 rounded-xl neon-border"
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                   style={{ background: `${ft.color}15`, color: ft.color, border: `1px solid ${ft.color}40` }}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="heading-display font-bold text-lg" style={{ color: ft.color }}>{ft.id}</p>
              <p className="text-[11px] dark:text-slate-400 text-slate-500 mt-0.5">{ft.name}</p>
              <p className="text-[10px] dark:text-slate-500 text-slate-500 font-mono mt-1">{ft.ext}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Dropzone */}
      <motion.div
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        animate={{ scale: dragOver ? 1.01 : 1 }}
        className={`relative p-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all
                    ${dragOver
                      ? 'border-[color:var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.05)]'
                      : 'dark:border-white/10 border-slate-300 dark:hover:border-white/30 hover:border-slate-400 dark:bg-white/[0.02] bg-white/40'}`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".ld,.st,.fbd,.sfc,.il,.txt,.xml"
          className="hidden"
          onChange={e => handleFiles(e.target.files)}
        />
        <div className="flex flex-col items-center text-center">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4
                       bg-[rgba(var(--accent-primary-rgb),0.10)] border border-[rgba(var(--accent-primary-rgb),0.30)]"
          >
            <UploadCloud className="w-8 h-8 text-[color:var(--accent-primary)]" />
          </motion.div>
          <h3 className="heading-display text-xl font-bold mb-2">
            Drop your PLC programs here
          </h3>
          <p className="text-sm dark:text-slate-400 text-slate-500 mb-5 max-w-md">
            Drag &amp; drop or click to browse · Supports LD, ST, FBD, SFC, IL · Up to 5 files
          </p>
          <button className="btn-solid">
            <UploadCloud className="w-4 h-4" />Browse Files
          </button>
        </div>
      </motion.div>

      {/* SAMPLE PROGRAMS — replaces the vague "Load Demo Files" */}
      <div className="rounded-2xl neon-border p-5">
        <div className="flex items-start justify-between mb-1">
          <div>
            <h3 className="heading-display font-bold text-base">No PLC file handy?</h3>
            <p className="text-xs dark:text-slate-400 text-slate-500 mt-1">
              Try one of our sample programs. Each demonstrates a different industrial scenario.
            </p>
          </div>
          <span className="chip bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[10px]">
            DEMO
          </span>
        </div>
        <div className="grid md:grid-cols-3 gap-3 mt-4">
          {SAMPLE_PROGRAMS.map((s, i) => (
            <motion.button
              key={s.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              onClick={() => loadSample(s)}
              whileHover={{ y: -3 }}
              className="text-left p-4 rounded-xl border dark:border-white/10 border-slate-200
                         dark:bg-white/[0.02] bg-slate-50/50
                         hover:border-[color:var(--accent-primary)] transition-all group"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                     style={{ background: `${s.color}15`, color: s.color, border: `1px solid ${s.color}40` }}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{s.title}</p>
                  <p className="text-[11px] font-mono dark:text-slate-500 text-slate-500 truncate">{s.name}</p>
                </div>
                <span className="chip text-[9px] font-mono shrink-0"
                      style={{ background: `${s.color}15`, color: s.color, border: `1px solid ${s.color}30` }}>
                  {s.type}
                </span>
              </div>
              <p className="text-xs dark:text-slate-400 text-slate-600 leading-relaxed mb-3">{s.desc}</p>
              <div className="flex flex-wrap gap-1.5">
                {s.tags.map(t => (
                  <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded
                                            dark:bg-white/5 bg-slate-100 dark:text-slate-400 text-slate-600">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-3 text-[11px] font-mono text-[color:var(--accent-primary)]
                              opacity-0 group-hover:opacity-100 transition-opacity">
                Click to analyze →
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Uploaded files queue */}
      {files.length > 0 && (
        <div className="space-y-3">
          <h4 className="heading-display text-sm font-bold tracking-wider uppercase dark:text-slate-300 text-slate-700">
            Active Processing Queue · {files.length}
          </h4>
          <AnimatePresence>
            {files.map(f => {
              const Icon = iconMap[f.type] || FileCode2
              const done = f.stage === stages.length - 1
              return (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-4 rounded-xl neon-border"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
                         style={{ background: `${f.color}15`, color: f.color, border: `1px solid ${f.color}40` }}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium truncate">{f.name}</p>
                        <span className="chip text-[10px] font-mono"
                              style={{ background: `${f.color}15`, color: f.color, border: `1px solid ${f.color}30` }}>
                          {f.type}
                        </span>
                      </div>
                      <p className="text-xs dark:text-slate-500 text-slate-500 font-mono">{f.size} · {f.time}</p>
                    </div>
                    <button
                      onClick={() => setFiles(prev => prev.filter(x => x.id !== f.id))}
                      className="w-8 h-8 rounded-lg border dark:border-white/10 border-slate-200
                                 hover:border-red-500 hover:text-red-500 dark:text-slate-400 text-slate-500
                                 transition-all flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    {stages.map((s, i) => {
                      const reached = f.stage >= i
                      const current = f.stage === i && !done
                      return (
                        <div key={s} className="flex items-center gap-2 flex-1">
                          <div className="flex flex-col items-center flex-1">
                            <div className="w-full h-1 rounded-full dark:bg-white/5 bg-slate-200 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: reached ? '100%' : '0%' }}
                                transition={{ duration: 0.6 }}
                                className="h-full rounded-full"
                                style={{ background: reached ? f.color : 'transparent' }}
                              />
                            </div>
                            <span className="mt-1.5 text-[9px] font-mono uppercase tracking-wider"
                                  style={{ color: reached ? f.color : undefined }}>
                              {current ? (
                                <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
                                  {s}
                                </motion.span>
                              ) : s}
                            </span>
                          </div>
                          {i < stages.length - 1 && <div className="w-3 h-px dark:bg-white/10 bg-slate-300 -mt-4" />}
                        </div>
                      )
                    })}
                    {done && <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-2 shrink-0" />}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

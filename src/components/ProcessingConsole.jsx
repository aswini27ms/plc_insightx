import { useEffect, useState } from 'react'
import { Terminal } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { consoleLines } from '../data/mockData'

const tagColors = {
  INIT:   '#94A3B8',
  LOAD:   '#00E5FF',
  PARSE:  '#00E5FF',
  AST:    '#A855F7',
  IO:     '#00FFD5',
  TIMER:  '#FFB800',
  COUNT:  '#FFB800',
  LOGIC:  '#A855F7',
  SAFETY: '#39FF14',
  LLM:    '#00FFD5',
  DONE:   '#39FF14'
}

export default function ProcessingConsole() {
  const [visible, setVisible] = useState([])

  useEffect(() => {
    let i = 0
    const id = setInterval(() => {
      if (i < consoleLines.length) {
        setVisible(v => [...v, consoleLines[i]])
        i++
      } else {
        // Loop with reset
        setTimeout(() => setVisible([]), 4000)
        clearInterval(id)
      }
    }, 380)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="rounded-2xl neon-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-neon-green" />
          <span className="text-xs font-mono uppercase tracking-widest text-slate-300">Live Processing Console</span>
        </div>
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-neon-red/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-neon-amber/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-neon-green/70" />
        </div>
      </div>

      {/* Body */}
      <div className="p-4 h-64 overflow-y-auto font-mono text-xs leading-relaxed bg-black/30">
        <AnimatePresence>
          {visible.filter(Boolean).map((line, i) => (
            <motion.div
              key={`${i}-${line?.t ?? 'line'}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex gap-3 mb-1.5"
            >
              <span className="text-slate-500 shrink-0">{line?.t ?? ''}</span>
              <span
                className="shrink-0 font-semibold w-14"
                style={{ color: tagColors[line?.tag] || '#94A3B8' }}
              >
                [{line?.tag ?? '---'}]
              </span>
              <span className="text-slate-300">{line?.text ?? ''}</span>
            </motion.div>
          ))}
        </AnimatePresence>

        {visible.length < consoleLines.length && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-neon-green">▸</span>
            <motion.span
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="text-neon-green"
            >
              processing...
            </motion.span>
          </div>
        )}
      </div>
    </div>
  )
}

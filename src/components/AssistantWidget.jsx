import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, X, Send, Sparkles } from 'lucide-react'

const suggestions = [
  'Explain rung 12 of conveyor_main.st',
  'What does timer T3 do?',
  'Show me all unsafe outputs',
  'Summarize this PLC program'
]

export default function AssistantWidget() {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Trigger bubble */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl flex items-center justify-center
                   shadow-neon-purple"
        style={{ background: 'linear-gradient(135deg, #A855F7, #00E5FF)' }}
        aria-label="Open assistant"
      >
        {open ? <X className="w-5 h-5 text-white" /> : <Bot className="w-6 h-6 text-white" />}
        {!open && (
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-neon-green
                           shadow-neon-green animate-pulse" />
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-24 right-6 z-40 w-[360px] max-w-[calc(100vw-3rem)]
                       rounded-2xl neon-border overflow-hidden"
            style={{ background: 'rgba(8, 9, 13, 0.92)', backdropFilter: 'blur(24px)' }}
          >
            <div className="p-4 border-b border-white/5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center
                              bg-gradient-to-br from-neon-purple to-neon-blue shadow-neon-purple">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold heading-display tracking-wide">Industrial Assistant</p>
                <p className="text-[10px] font-mono text-neon-green flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                  Online · IEC 61131-3 expert
                </p>
              </div>
            </div>

            <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
              <div className="p-3 rounded-xl bg-neon-purple/10 border border-neon-purple/20 text-sm">
                Hi Engineer 👋 — Need help understanding any PLC logic, timer behaviour, or safety interlock?
                I can explain rungs, trace I/O, or suggest optimizations.
              </div>

              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mt-2">Try asking</p>
              {suggestions.map((s, i) => (
                <motion.button
                  key={i}
                  whileHover={{ x: 4 }}
                  className="w-full text-left p-2.5 rounded-lg bg-white/[0.03] border border-white/10
                             hover:border-neon-blue/50 hover:bg-neon-blue/5 text-xs text-slate-300 transition-all"
                >
                  {s}
                </motion.button>
              ))}
            </div>

            <div className="p-3 border-t border-white/5 flex gap-2">
              <input
                placeholder="Ask anything about your PLC..."
                className="flex-1 h-10 px-3 rounded-lg bg-white/[0.04] border border-white/10
                           focus:border-neon-blue/60 outline-none text-sm placeholder:text-slate-500"
              />
              <button className="w-10 h-10 rounded-lg flex items-center justify-center
                                 bg-gradient-to-br from-neon-blue to-neon-purple text-bg-deep
                                 hover:shadow-neon-blue transition-all">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

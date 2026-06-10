import { motion } from 'framer-motion'

export default function ConfidenceMeter({ value = 96 }) {
  const radius = 70
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="relative p-6 rounded-2xl neon-border h-full">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs uppercase tracking-widest font-mono text-slate-400">AI Confidence</h3>
        <span className="chip bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan">Insight-v3</span>
      </div>

      <div className="relative flex items-center justify-center h-48">
        <svg width="180" height="180" viewBox="0 0 180 180" className="-rotate-90">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00E5FF" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#00FFD5" />
            </linearGradient>
            <filter id="gaugeGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background ring */}
          <circle cx="90" cy="90" r={radius} fill="none"
                  stroke="rgba(255,255,255,0.06)" strokeWidth="10" />

          {/* Tick marks */}
          {Array.from({ length: 40 }).map((_, i) => {
            const angle = (i / 40) * 360
            const isMajor = i % 5 === 0
            const innerR = isMajor ? 52 : 56
            const x1 = 90 + innerR * Math.cos((angle * Math.PI) / 180)
            const y1 = 90 + innerR * Math.sin((angle * Math.PI) / 180)
            const x2 = 90 + 60 * Math.cos((angle * Math.PI) / 180)
            const y2 = 90 + 60 * Math.sin((angle * Math.PI) / 180)
            return (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={isMajor ? '#00E5FF' : 'rgba(255,255,255,0.15)'}
                    strokeWidth={isMajor ? 1.5 : 1} />
            )
          })}

          {/* Progress arc */}
          <motion.circle
            cx="90" cy="90" r={radius}
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
            filter="url(#gaugeGlow)"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="heading-display text-5xl font-bold text-gradient"
          >
            {value}<span className="text-xl">%</span>
          </motion.span>
          <span className="text-[10px] uppercase tracking-widest font-mono text-slate-500 mt-1">Accuracy</span>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] font-mono text-slate-500 uppercase">Logic</p>
          <p className="text-sm font-semibold text-neon-blue">98%</p>
        </div>
        <div>
          <p className="text-[10px] font-mono text-slate-500 uppercase">Safety</p>
          <p className="text-sm font-semibold text-neon-cyan">94%</p>
        </div>
        <div>
          <p className="text-[10px] font-mono text-slate-500 uppercase">Naming</p>
          <p className="text-sm font-semibold text-neon-purple">92%</p>
        </div>
      </div>
    </div>
  )
}

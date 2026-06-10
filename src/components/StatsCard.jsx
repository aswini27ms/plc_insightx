import { motion } from 'framer-motion'

export default function StatsCard({ icon: Icon, label, value, change, color = '#00E5FF', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="relative p-5 rounded-2xl neon-border overflow-hidden group cursor-pointer"
    >
      <div className="scan-line" />

      <div className="flex items-start justify-between mb-4">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center relative"
          style={{
            background: `linear-gradient(135deg, ${color}25, ${color}10)`,
            border: `1px solid ${color}40`
          }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
          <div
            className="absolute inset-0 rounded-xl blur-md opacity-0 group-hover:opacity-60 transition-opacity"
            style={{ background: color }}
          />
        </div>
        {change && (
          <span
            className="chip text-[10px] font-mono"
            style={{
              background: `${color}15`,
              border: `1px solid ${color}30`,
              color
            }}
          >
            {change}
          </span>
        )}
      </div>

      <p className="text-xs text-slate-400 uppercase tracking-widest font-mono mb-1">{label}</p>
      <p className="heading-display text-3xl font-bold" style={{ color }}>{value}</p>

      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          boxShadow: `0 0 8px ${color}`
        }}
      />
    </motion.div>
  )
}

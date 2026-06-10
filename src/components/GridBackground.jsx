import { motion } from 'framer-motion'

export default function GridBackground({ intense = false }) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base color */}
      <div className="absolute inset-0 dark:bg-bg-deep bg-[#EEF2F7]" />

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 grid-bg opacity-50 dark:opacity-60"
        style={{ maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)' }}
      />

      {/* Colored ambient orbs — DARK MODE ONLY (they look out of place in light) */}
      <div className="hidden dark:block">
        <motion.div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full blur-[140px]"
          style={{ background: 'radial-gradient(circle, rgba(0,229,255,0.12), transparent 60%)' }}
          animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-1/2 -right-40 w-[600px] h-[600px] rounded-full blur-[160px]"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.10), transparent 60%)' }}
          animate={{ x: [0, -50, 0], y: [0, -60, 0] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        />
        {intense && (
          <motion.div
            className="absolute bottom-0 left-1/3 w-[450px] h-[450px] rounded-full blur-[130px]"
            style={{ background: 'radial-gradient(circle, rgba(0,255,213,0.08), transparent 60%)' }}
            animate={{ x: [0, 80, 0], y: [0, 30, 0] }}
            transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>

      {/* Light mode subtle top accent (NOT glowy) */}
      <div className="hidden light-only-visible dark:hidden absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-slate-100/60 to-transparent" />

      {/* Bottom vignette - dark mode only */}
      <div className="absolute inset-0 dark:bg-radial-fade hidden dark:block" />
    </div>
  )
}

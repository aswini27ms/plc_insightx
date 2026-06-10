import { motion } from 'framer-motion'
import { UploadCloud } from 'lucide-react'
import FileUpload from '../components/FileUpload'

export default function UploadPage() {
  return (
    <div className="p-6 lg:p-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs font-mono uppercase tracking-widest text-neon-cyan mb-2 flex items-center gap-2">
          <UploadCloud className="w-3.5 h-3.5" /> Ingest Pipeline
        </p>
        <h1 className="heading-display text-4xl font-bold">
          Upload <span className="text-gradient">PLC Files</span>
        </h1>
        <p className="text-slate-400 mt-2">
          Drop any IEC 61131-3 program — we’ll parse, analyze, and narrate it in seconds.
        </p>
      </motion.div>

      <FileUpload />
    </div>
  )
}

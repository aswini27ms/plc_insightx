import { motion } from 'framer-motion'
import {
  FileStack, Cpu, FileText, Boxes, Gauge, TrendingUp,
  AlertTriangle, CheckCircle2, Sparkles
} from 'lucide-react'
import StatsCard from '../components/StatsCard'
import ConfidenceMeter from '../components/ConfidenceMeter'
import ProcessingConsole from '../components/ProcessingConsole'
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts'
import { fileTypeDistribution, processingTrend, complexityScores, recentFiles, aiInsights } from '../data/mockData'

const TooltipBox = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="px-3 py-2 rounded-lg bg-bg-deep/95 border border-neon-blue/40 shadow-neon-blue text-xs font-mono">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-neon-cyan mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse shadow-neon-cyan" />
            Command Center · Online
          </p>
          <h1 className="heading-display text-4xl lg:text-5xl font-bold leading-tight">
            Welcome, <span className="text-gradient">Engineer</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm md:text-base">
            Decode industrial PLC logic smarter — your insights are ready.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-neon">
            <Sparkles className="w-4 h-4" /> Generate Report
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard icon={FileStack} label="Files Uploaded"      value="142"  change="+12%" color="#00E5FF" delay={0.05} />
        <StatsCard icon={Cpu}       label="Programs Parsed"     value="138"  change="+8%"  color="#A855F7" delay={0.1}  />
        <StatsCard icon={FileText}  label="Narratives Generated" value="138" change="+15%" color="#00FFD5" delay={0.15} />
        <StatsCard icon={Boxes}     label="Functional Blocks"   value="2,418" change="+22%" color="#39FF14" delay={0.2} />
        <StatsCard icon={Gauge}     label="Avg. Confidence"     value="96%"  change="+2%"  color="#FFB800" delay={0.25} />
      </div>

      {/* Confidence + Console + Insights */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <ConfidenceMeter value={96} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <ProcessingConsole />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl neon-border p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs uppercase tracking-widest font-mono text-slate-400">AI Insights</h3>
            <span className="chip bg-neon-amber/10 border border-neon-amber/30 text-neon-amber">{aiInsights.length}</span>
          </div>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {aiInsights.map((ins, i) => {
              const cfg = {
                warning:  { color: '#FFB800', Icon: AlertTriangle },
                info:     { color: '#00E5FF', Icon: Sparkles },
                success:  { color: '#39FF14', Icon: CheckCircle2 },
                critical: { color: '#FF3D71', Icon: AlertTriangle }
              }[ins.severity]
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                  className="p-3 rounded-lg border bg-white/[0.02] flex gap-3"
                  style={{ borderColor: cfg.color + '30' }}
                >
                  <cfg.Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: cfg.color }} />
                  <div>
                    <p className="text-xs font-semibold" style={{ color: cfg.color }}>{ins.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{ins.detail}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Distribution pie */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="rounded-2xl neon-border p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs uppercase tracking-widest font-mono text-slate-400">File Type Distribution</h3>
            <TrendingUp className="w-4 h-4 text-neon-cyan" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={fileTypeDistribution}
                cx="50%" cy="50%"
                innerRadius={50} outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {fileTypeDistribution.map((e, i) => (
                  <Cell key={i} fill={e.color} stroke={e.color} strokeWidth={1} />
                ))}
              </Pie>
              <Tooltip content={<TooltipBox />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-5 gap-2 mt-2">
            {fileTypeDistribution.map(f => (
              <div key={f.name} className="text-center">
                <div className="h-1 rounded-full mb-1" style={{ background: f.color }} />
                <p className="text-[10px] font-mono text-slate-400">{f.name}</p>
                <p className="text-xs font-bold" style={{ color: f.color }}>{f.value}%</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Trend area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="lg:col-span-2 rounded-2xl neon-border p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs uppercase tracking-widest font-mono text-slate-400">Processing Trend · 7 Days</h3>
            <div className="flex gap-3 text-[10px] font-mono">
              <span className="text-neon-blue">● Files</span>
              <span className="text-neon-purple">● Accuracy</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={processingTrend}>
              <defs>
                <linearGradient id="areaBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.5}/>
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="areaPurple" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A855F7" stopOpacity={0.5}/>
                  <stop offset="100%" stopColor="#A855F7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={11} />
              <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
              <Tooltip content={<TooltipBox />} />
              <Area type="monotone" dataKey="files"    stroke="#00E5FF" strokeWidth={2}
                    fill="url(#areaBlue)"   name="Files" />
              <Area type="monotone" dataKey="accuracy" stroke="#A855F7" strokeWidth={2}
                    fill="url(#areaPurple)" name="Accuracy" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent + Complexity */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="lg:col-span-2 rounded-2xl neon-border p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs uppercase tracking-widest font-mono text-slate-400">Recent Projects</h3>
            <button className="text-[11px] font-mono text-neon-blue hover:text-neon-cyan">View all →</button>
          </div>
          <div className="space-y-2">
            {recentFiles.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.05 }}
                className="flex items-center gap-4 p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.05]
                           border border-transparent hover:border-neon-blue/30 transition-all cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs heading-display"
                     style={{
                       background: 'linear-gradient(135deg, rgba(0,229,255,0.15), rgba(168,85,247,0.15))',
                       border: '1px solid rgba(0,229,255,0.3)',
                       color: '#00E5FF'
                     }}>
                  {f.type}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{f.name}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{f.size} · {f.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-neon-green">{f.accuracy}%</p>
                  <p className="text-[10px] text-slate-500 font-mono">confidence</p>
                </div>
                <span className="chip bg-neon-green/10 border border-neon-green/30 text-neon-green">
                  <CheckCircle2 className="w-3 h-3" /> {f.status}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Complexity radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="rounded-2xl neon-border p-5"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs uppercase tracking-widest font-mono text-slate-400">Complexity Score</h3>
            <span className="chip bg-neon-amber/10 border border-neon-amber/30 text-neon-amber">Intermediate</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={complexityScores}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10, fontFamily: 'Orbitron' }} />
              <PolarRadiusAxis stroke="rgba(255,255,255,0.1)" tick={false} />
              <Radar dataKey="value" stroke="#00E5FF" strokeWidth={2}
                     fill="#00E5FF" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="mt-2 flex items-center justify-around text-[10px] font-mono text-slate-400">
            <span>Beginner</span>
            <span className="text-neon-amber font-bold">▲ Intermediate</span>
            <span>Complex</span>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

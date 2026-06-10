import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Download, FileText, FileJson, FileType, FileCode, CheckCircle2,
  Loader2, FileDown, History, Trash2
} from 'lucide-react'
import jsPDF from 'jspdf'
import { sampleNarrative, ioConditions, plcConfig, aiInsights, recentFiles } from '../data/mockData'

const FORMATS = [
  { id: 'pdf',  name: 'PDF Report',  desc: 'Polished engineering document',     icon: FileText, color: '#EF4444', ext: 'pdf' },
  { id: 'docx', name: 'Word DOC',    desc: 'Editable engineering report',       icon: FileType, color: '#0EA5E9', ext: 'doc' },
  { id: 'json', name: 'JSON Bundle', desc: 'Machine-readable structured data',  icon: FileJson, color: '#F59E0B', ext: 'json' },
  { id: 'txt',  name: 'Plain Text',  desc: 'Raw narrative · TXT',               icon: FileCode, color: '#10B981', ext: 'txt' }
]

const ALL_SECTIONS = [
  'Control Narrative', 'Functional Analysis', 'PLC Configuration', 'AI Insights',
  'Logic Visualization', 'I/O Tables', 'Safety Audit', 'Recommendations'
]

/* ─────────────────────────────────────────────
   File download helper
   ───────────────────────────────────────────── */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 100)
}

/* ─────────────────────────────────────────────
   Export page
   ───────────────────────────────────────────── */
export default function ExportPage() {
  const [exporting, setExporting] = useState(null)
  const [completed, setCompleted] = useState(null)
  const [sections, setSections] = useState(new Set(ALL_SECTIONS))
  const [activeFileId, setActiveFileId] = useState(recentFiles[0].id)
  const [history, setHistory] = useState([])

  const activeFile = recentFiles.find(f => f.id === activeFileId) || recentFiles[0]

  const toggleSection = (s) => {
    setSections(prev => {
      const next = new Set(prev)
      next.has(s) ? next.delete(s) : next.add(s)
      return next
    })
  }
  const selectAll  = () => setSections(new Set(ALL_SECTIONS))
  const selectNone = () => setSections(new Set())

  /* ── Compose report payload from current selections ── */
  const buildReportData = () => {
    const data = {
      meta: {
        generator: 'PLC InsightX v2.4',
        generated_at: new Date().toLocaleString(),
        source_file: activeFile.name,
        file_type: activeFile.type,
        file_size: activeFile.size,
        ai_confidence: activeFile.accuracy + '%'
      },
      selected_sections: Array.from(sections)
    }
    if (sections.has('Control Narrative'))  data.control_narrative  = sampleNarrative
    if (sections.has('I/O Tables') || sections.has('Functional Analysis')) data.io_conditions = ioConditions
    if (sections.has('PLC Configuration'))  data.plc_configuration  = plcConfig
    if (sections.has('AI Insights'))        data.ai_insights        = aiInsights
    if (sections.has('Recommendations')) {
      data.recommendations = aiInsights
        .filter(i => i.severity === 'warning' || i.severity === 'info')
        .map(i => ({ title: i.title, detail: i.detail }))
    }
    if (sections.has('Safety Audit')) {
      data.safety_audit = {
        e_stop_chain:    'Verified — drops all outputs within 1 scan',
        safety_relay_k1: 'Required for any RUN transition',
        watchdog_t3:     '15s cycle timeout watchdog',
        manual_reset:    'Required to exit SAFE_STOP'
      }
    }
    return data
  }

  const buildFilename = (ext) => {
    const base = activeFile.name.replace(/\.[^.]+$/, '')
    const date = new Date().toISOString().split('T')[0]
    return `plc-insightx_${base}_${date}.${ext}`
  }

  /* ────────── JSON export ────────── */
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(buildReportData(), null, 2)], {
      type: 'application/json'
    })
    downloadBlob(blob, buildFilename('json'))
  }

  /* ────────── TXT export ────────── */
  const exportTXT = () => {
    const d = buildReportData()
    let t = ''
    t += '═══════════════════════════════════════════════════\n'
    t += '          PLC INSIGHTX — ANALYSIS REPORT\n'
    t += '═══════════════════════════════════════════════════\n\n'
    t += `Generated:     ${d.meta.generated_at}\n`
    t += `Source File:   ${d.meta.source_file}\n`
    t += `File Type:     ${d.meta.file_type}  (${d.meta.file_size})\n`
    t += `AI Confidence: ${d.meta.ai_confidence}\n`
    t += `Sections:      ${d.selected_sections.length} of ${ALL_SECTIONS.length}\n\n`

    if (d.control_narrative) {
      t += '─── CONTROL NARRATIVE ────────────────────────────\n\n'
      t += d.control_narrative + '\n\n'
    }
    if (d.io_conditions) {
      t += '─── I/O CONDITIONS ───────────────────────────────\n\n'
      t += 'INPUTS:\n'
      d.io_conditions.inputs.forEach(i => {
        t += `  ${i.tag.padEnd(8)} ${i.name.padEnd(20)} ${i.state.padEnd(10)} ${i.description}\n`
      })
      t += '\nOUTPUTS:\n'
      d.io_conditions.outputs.forEach(o => {
        t += `  ${o.tag.padEnd(8)} ${o.name.padEnd(20)} ${o.state.padEnd(10)} ${o.description}\n`
      })
      t += '\n'
    }
    if (d.plc_configuration) {
      t += '─── PLC CONFIGURATION ────────────────────────────\n\n'
      t += 'TIMERS:\n'
      d.plc_configuration.timers.forEach(x =>
        t += `  ${x.name.padEnd(4)} ${x.type.padEnd(5)} preset=${x.preset.padEnd(10)} — ${x.usage}\n`)
      t += '\nCOUNTERS:\n'
      d.plc_configuration.counters.forEach(x =>
        t += `  ${x.name.padEnd(4)} ${x.type.padEnd(5)} preset=${String(x.preset).padEnd(5)} current=${String(x.current).padEnd(5)} — ${x.usage}\n`)
      t += '\nVARIABLES:\n'
      d.plc_configuration.variables.forEach(x =>
        t += `  ${x.name.padEnd(20)} ${x.type.padEnd(6)} ${x.scope.padEnd(8)} = ${x.value}\n`)
      t += '\n'
    }
    if (d.ai_insights) {
      t += '─── AI INSIGHTS ──────────────────────────────────\n\n'
      d.ai_insights.forEach(i => {
        t += `[${i.severity.toUpperCase()}] ${i.title}\n`
        t += `   ${i.detail}\n\n`
      })
    }
    if (d.safety_audit) {
      t += '─── SAFETY AUDIT ─────────────────────────────────\n\n'
      Object.entries(d.safety_audit).forEach(([k, v]) =>
        t += `  ${k.padEnd(20)} ${v}\n`)
      t += '\n'
    }
    t += '═══════════════════════════════════════════════════\n'
    t += '          End of report · PLC InsightX v2.4\n'
    t += '═══════════════════════════════════════════════════\n'

    downloadBlob(new Blob([t], { type: 'text/plain' }), buildFilename('txt'))
  }

  /* ────────── DOCX export (HTML-as-DOC trick — opens in Word) ────────── */
  const exportDOCX = () => {
    const d = buildReportData()
    const css = `
      body { font-family: Calibri, sans-serif; color:#1F2937; max-width: 800px; }
      h1 { color:#0284C7; font-size:24pt; border-bottom:3px solid #0284C7; padding-bottom:6px; }
      h2 { color:#7C3AED; font-size:14pt; margin-top:24px; border-bottom:1px solid #E5E7EB; padding-bottom:4px; }
      h3 { color:#475569; font-size:11pt; margin-top:16px; }
      .meta { color:#64748B; font-size:10pt; margin-bottom:20px; }
      table { border-collapse:collapse; width:100%; margin:8px 0; font-size:10pt; }
      th { background:#F1F5F9; padding:6px 10px; text-align:left; border:1px solid #CBD5E1; color:#1F2937; }
      td { padding:6px 10px; border:1px solid #E5E7EB; }
      tr:nth-child(even) td { background:#FAFAFA; }
      .insight { border-left:4px solid; padding:8px 12px; margin:6px 0; font-size:10pt; }
      .warning { border-color:#F59E0B; background:#FEF9E7; }
      .info { border-color:#0EA5E9; background:#EFF6FF; }
      .success { border-color:#10B981; background:#ECFDF5; }
      .critical { border-color:#EF4444; background:#FEF2F2; }
      .footer { text-align:center; color:#94A3B8; font-size:9pt; margin-top:32px; border-top:1px solid #E5E7EB; padding-top:8px; }
    `
    let h = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
<head><meta charset='utf-8'><title>PLC InsightX Report</title><style>${css}</style></head>
<body>
<h1>PLC InsightX — Analysis Report</h1>
<div class="meta">
  <strong>Generated:</strong> ${d.meta.generated_at}<br>
  <strong>Source:</strong> ${d.meta.source_file} (${d.meta.file_type}, ${d.meta.file_size})<br>
  <strong>AI Confidence:</strong> ${d.meta.ai_confidence}
</div>`

    if (d.control_narrative) {
      h += `<h2>Control Narrative</h2>`
      d.control_narrative.split('\n\n').forEach(p => h += `<p>${p}</p>`)
    }
    if (d.io_conditions) {
      h += `<h2>I/O Conditions</h2><h3>Inputs</h3>
        <table><tr><th>Tag</th><th>Name</th><th>State</th><th>Description</th></tr>`
      d.io_conditions.inputs.forEach(i =>
        h += `<tr><td>${i.tag}</td><td>${i.name}</td><td>${i.state}</td><td>${i.description}</td></tr>`)
      h += `</table><h3>Outputs</h3>
        <table><tr><th>Tag</th><th>Name</th><th>State</th><th>Description</th></tr>`
      d.io_conditions.outputs.forEach(o =>
        h += `<tr><td>${o.tag}</td><td>${o.name}</td><td>${o.state}</td><td>${o.description}</td></tr>`)
      h += `</table>`
    }
    if (d.plc_configuration) {
      h += `<h2>PLC Configuration</h2><h3>Timers</h3>
        <table><tr><th>Name</th><th>Type</th><th>Preset</th><th>Current</th><th>Usage</th></tr>`
      d.plc_configuration.timers.forEach(x =>
        h += `<tr><td>${x.name}</td><td>${x.type}</td><td>${x.preset}</td><td>${x.current}</td><td>${x.usage}</td></tr>`)
      h += `</table><h3>Counters</h3>
        <table><tr><th>Name</th><th>Type</th><th>Preset</th><th>Current</th><th>Usage</th></tr>`
      d.plc_configuration.counters.forEach(x =>
        h += `<tr><td>${x.name}</td><td>${x.type}</td><td>${x.preset}</td><td>${x.current}</td><td>${x.usage}</td></tr>`)
      h += `</table><h3>Variables</h3>
        <table><tr><th>Name</th><th>Type</th><th>Scope</th><th>Value</th></tr>`
      d.plc_configuration.variables.forEach(x =>
        h += `<tr><td>${x.name}</td><td>${x.type}</td><td>${x.scope}</td><td>${x.value}</td></tr>`)
      h += `</table>`
    }
    if (d.ai_insights) {
      h += `<h2>AI Insights</h2>`
      d.ai_insights.forEach(i =>
        h += `<div class="insight ${i.severity}"><strong>[${i.severity.toUpperCase()}] ${i.title}</strong><br>${i.detail}</div>`)
    }
    if (d.safety_audit) {
      h += `<h2>Safety Audit</h2>
        <table><tr><th>Path</th><th>Status</th></tr>`
      Object.entries(d.safety_audit).forEach(([k, v]) =>
        h += `<tr><td>${k.replace(/_/g, ' ')}</td><td>${v}</td></tr>`)
      h += `</table>`
    }
    h += `<div class="footer">PLC InsightX v2.4 · Auto-generated report</div></body></html>`

    downloadBlob(new Blob([h], { type: 'application/msword' }), buildFilename('doc'))
  }

  /* ────────── PDF export (jsPDF) ────────── */
  const exportPDF = () => {
    const d = buildReportData()
    const pdf = new jsPDF()
    const margin = 18
    const pageW = 210
    const pageH = 297
    const contentW = pageW - margin * 2
    let y = 0

    const checkPage = (need = 10) => {
      if (y + need > pageH - 18) { pdf.addPage(); y = 20 }
    }
    const addHeader = () => {
      pdf.setFillColor(2, 132, 199)
      pdf.rect(0, 0, pageW, 14, 'F')
      pdf.setTextColor(255, 255, 255)
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(11)
      pdf.text('PLC InsightX', margin, 9)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(8)
      pdf.text('Analysis Report', pageW - margin, 9, { align: 'right' })
    }
    const addSection = (title, color) => {
      checkPage(18)
      pdf.setTextColor(...color)
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(13)
      pdf.text(title, margin, y); y += 5
      pdf.setDrawColor(...color); pdf.setLineWidth(0.6)
      pdf.line(margin, y, margin + 35, y); y += 6
      pdf.setTextColor(31, 41, 55)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(9.5)
    }

    addHeader()
    y = 24
    pdf.setTextColor(31, 41, 55)
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(20)
    pdf.text('Analysis Report', margin, y); y += 8

    pdf.setTextColor(100, 116, 139)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9)
    pdf.text(`Generated: ${d.meta.generated_at}`, margin, y); y += 4.5
    pdf.text(`Source: ${d.meta.source_file}  ·  ${d.meta.file_type}  ·  ${d.meta.file_size}`, margin, y); y += 4.5
    pdf.text(`AI Confidence: ${d.meta.ai_confidence}  ·  Sections: ${d.selected_sections.length}/${ALL_SECTIONS.length}`, margin, y); y += 8

    pdf.setDrawColor(229, 231, 235); pdf.setLineWidth(0.3)
    pdf.line(margin, y, pageW - margin, y); y += 8

    if (d.control_narrative) {
      addSection('Control Narrative', [2, 132, 199])
      const lines = pdf.splitTextToSize(d.control_narrative, contentW)
      lines.forEach(ln => { checkPage(5); pdf.text(ln, margin, y); y += 4.5 })
      y += 4
    }

    if (d.io_conditions) {
      addSection('Input Conditions', [14, 165, 233])
      d.io_conditions.inputs.forEach(i => {
        checkPage(8)
        pdf.setFont('helvetica', 'bold')
        pdf.text(i.tag, margin, y)
        pdf.setFont('helvetica', 'normal')
        pdf.text(`${i.name}  —  ${i.state}`, margin + 18, y); y += 4
        pdf.setFontSize(8); pdf.setTextColor(100, 116, 139)
        pdf.text(i.description, margin + 18, y); y += 5
        pdf.setFontSize(9.5); pdf.setTextColor(31, 41, 55)
      })
      y += 3

      addSection('Output Conditions', [168, 85, 247])
      d.io_conditions.outputs.forEach(o => {
        checkPage(8)
        pdf.setFont('helvetica', 'bold')
        pdf.text(o.tag, margin, y)
        pdf.setFont('helvetica', 'normal')
        pdf.text(`${o.name}  —  ${o.state}`, margin + 18, y); y += 4
        pdf.setFontSize(8); pdf.setTextColor(100, 116, 139)
        pdf.text(o.description, margin + 18, y); y += 5
        pdf.setFontSize(9.5); pdf.setTextColor(31, 41, 55)
      })
      y += 4
    }

    if (d.plc_configuration) {
      addSection('PLC Configuration', [245, 158, 11])
      const writeRows = (label, rows, format) => {
        checkPage(10)
        pdf.setFont('helvetica', 'bold'); pdf.text(label, margin, y); y += 5
        pdf.setFont('helvetica', 'normal')
        rows.forEach(r => { checkPage(5); pdf.text(format(r), margin + 4, y); y += 4.5 })
        y += 3
      }
      writeRows('Timers:',    d.plc_configuration.timers,
        t => `${t.name}  (${t.type})  preset=${t.preset}  current=${t.current}  — ${t.usage}`)
      writeRows('Counters:',  d.plc_configuration.counters,
        c => `${c.name}  (${c.type})  preset=${c.preset}  current=${c.current}  — ${c.usage}`)
      writeRows('Variables:', d.plc_configuration.variables,
        v => `${v.name}: ${v.type}  (${v.scope}) = ${v.value}`)
    }

    if (d.ai_insights) {
      addSection('AI Insights', [239, 68, 68])
      d.ai_insights.forEach(i => {
        checkPage(12)
        pdf.setFont('helvetica', 'bold')
        pdf.text(`[${i.severity.toUpperCase()}] ${i.title}`, margin, y); y += 4.5
        pdf.setFont('helvetica', 'normal')
        const detailLines = pdf.splitTextToSize(i.detail, contentW)
        detailLines.forEach(ln => { checkPage(5); pdf.text(ln, margin, y); y += 4 })
        y += 4
      })
    }

    if (d.safety_audit) {
      addSection('Safety Audit', [16, 185, 129])
      Object.entries(d.safety_audit).forEach(([k, v]) => {
        checkPage(6)
        pdf.setFont('helvetica', 'bold')
        pdf.text(k.replace(/_/g, ' '), margin, y)
        pdf.setFont('helvetica', 'normal')
        pdf.text(v, margin + 50, y); y += 5
      })
    }

    // Footer on all pages
    const total = pdf.internal.getNumberOfPages()
    for (let p = 1; p <= total; p++) {
      pdf.setPage(p)
      pdf.setFontSize(7.5); pdf.setTextColor(148, 163, 184)
      pdf.text(`PLC InsightX v2.4 · ${d.meta.source_file}`, margin, pageH - 8)
      pdf.text(`Page ${p} of ${total}`, pageW - margin, pageH - 8, { align: 'right' })
    }

    pdf.save(buildFilename('pdf'))
  }

  /* ────────── Run export ────────── */
  const runExport = async (formatId) => {
    if (sections.size === 0) {
      alert('Please select at least one report section.')
      return
    }
    setExporting(formatId)
    setCompleted(null)

    try {
      // small visual delay so the loading state is visible
      await new Promise(r => setTimeout(r, 600))
      switch (formatId) {
        case 'pdf':  exportPDF();  break
        case 'docx': exportDOCX(); break
        case 'json': exportJSON(); break
        case 'txt':  exportTXT();  break
      }

      const fmt = FORMATS.find(f => f.id === formatId)
      setHistory(h => [{
        id: Date.now(),
        format: formatId,
        name: fmt.name,
        color: fmt.color,
        filename: buildFilename(fmt.ext),
        time: new Date().toLocaleTimeString(),
        sections: sections.size
      }, ...h.slice(0, 4)])

      setCompleted(formatId)
      setTimeout(() => setCompleted(null), 2200)
    } catch (e) {
      console.error('Export failed:', e)
      alert('Export failed: ' + e.message)
    } finally {
      setExporting(null)
    }
  }

  /* ═══════════════════════════════════════════════ */
  return (
    <div className="page-fade-in p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
            <Download className="w-3.5 h-3.5" /> Distribution
          </p>
          <h1 className="heading-display text-3xl lg:text-4xl font-bold">
            Export <span className="text-gradient">Reports</span>
          </h1>
          <p className="dark:text-slate-400 text-slate-500 mt-2 text-sm">
            Pick a source file, choose what to include, then download in your preferred format.
          </p>
        </div>
      </div>

      {/* Source File Selector */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="neon-border p-5"
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center
                            bg-[rgba(var(--accent-primary-rgb),0.10)]
                            text-[color:var(--accent-primary)]">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500">Source File</p>
              <p className="text-sm font-semibold">{activeFile.name}</p>
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-[11px] font-mono uppercase tracking-widest dark:text-slate-400 text-slate-500 mb-1.5 block">
              Switch file
            </label>
            <select
              value={activeFileId}
              onChange={e => setActiveFileId(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-lg bg-white/[0.04] border border-white/10 outline-none text-sm"
            >
              {recentFiles.map(f => (
                <option key={f.id} value={f.id}>
                  {f.name} · {f.type} · {f.accuracy}% confidence
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-[10px] font-mono uppercase dark:text-slate-500 text-slate-500">Size</p>
              <p className="text-sm font-bold">{activeFile.size}</p>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase dark:text-slate-500 text-slate-500">Type</p>
              <p className="text-sm font-bold">{activeFile.type}</p>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase dark:text-slate-500 text-slate-500">Conf.</p>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{activeFile.accuracy}%</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Section checkboxes — now stateful! */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="neon-border p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-[11px] uppercase tracking-widest font-mono dark:text-slate-400 text-slate-500">
              Report Sections
            </h3>
            <p className="text-xs dark:text-slate-500 text-slate-500 mt-0.5">
              {sections.size} of {ALL_SECTIONS.length} selected
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={selectAll}
                    className="text-[11px] font-mono dark:text-slate-300 text-slate-600 hover:text-[color:var(--accent-primary)] transition-colors">
              Select all
            </button>
            <span className="text-slate-600">|</span>
            <button onClick={selectNone}
                    className="text-[11px] font-mono dark:text-slate-300 text-slate-600 hover:text-[color:var(--accent-primary)] transition-colors">
              Clear
            </button>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {ALL_SECTIONS.map(s => {
            const isOn = sections.has(s)
            return (
              <label
                key={s}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer
                            transition-all select-none
                            ${isOn
                              ? 'border-[color:var(--accent-primary)] bg-[rgba(var(--accent-primary-rgb),0.06)]'
                              : 'dark:border-white/5 border-slate-200 dark:bg-white/[0.02] bg-slate-50/50 hover:border-slate-300 dark:hover:border-white/20'}`}
              >
                <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border-2 transition-all
                                 ${isOn
                                   ? 'border-[color:var(--accent-primary)] bg-[color:var(--accent-primary)]'
                                   : 'dark:border-slate-600 border-slate-300'}`}>
                  {isOn && <CheckCircle2 className="w-3 h-3 text-white" strokeWidth={3} />}
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={isOn}
                  onChange={() => toggleSection(s)}
                />
                <span className={`text-sm ${isOn ? 'font-medium' : ''}`}>{s}</span>
              </label>
            )
          })}
        </div>
      </motion.div>

      {/* Format cards — REAL downloads */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FORMATS.map((f, i) => {
          const isExporting = exporting === f.id
          const isComplete  = completed === f.id
          const Icon = f.icon
          return (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="neon-border p-5 relative overflow-hidden"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                   style={{ background: `${f.color}15`, color: f.color }}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="heading-display font-bold text-base" style={{ color: f.color }}>
                {f.name}
              </h3>
              <p className="text-xs dark:text-slate-400 text-slate-500 mt-1 mb-4 h-8">{f.desc}</p>

              <button
                onClick={() => runExport(f.id)}
                disabled={isExporting || sections.size === 0}
                className="w-full py-2.5 rounded-lg font-medium text-sm transition-all
                           disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center justify-center gap-2"
                style={{
                  background: isComplete ? '#10B98115' : `${f.color}15`,
                  border: `1px solid ${isComplete ? '#10B981' : f.color}50`,
                  color: isComplete ? '#10B981' : f.color
                }}
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : isComplete ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Downloaded
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download .{f.ext}
                  </>
                )}
              </button>
            </motion.div>
          )
        })}
      </div>

      {/* Recent Exports */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="neon-border p-5"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 dark:text-slate-400 text-slate-500" />
            <h3 className="text-[11px] uppercase tracking-widest font-mono dark:text-slate-400 text-slate-500">
              Recent Exports · This Session
            </h3>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => setHistory([])}
              className="text-[11px] font-mono dark:text-slate-400 text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <div className="py-6 text-center text-xs dark:text-slate-500 text-slate-400">
            No exports yet. Pick a format above to generate your first report.
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {history.map(h => (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center gap-3 p-3 rounded-lg dark:bg-white/[0.02] bg-slate-50/50 border dark:border-white/5 border-slate-200"
                >
                  <div className="w-8 h-8 rounded-md flex items-center justify-center"
                       style={{ background: `${h.color}15`, color: h.color }}>
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{h.filename}</p>
                    <p className="text-[11px] font-mono dark:text-slate-500 text-slate-500">
                      {h.name} · {h.sections} sections · {h.time}
                    </p>
                  </div>
                  <span className="chip text-emerald-600 dark:text-emerald-400
                                   bg-emerald-500/10 border border-emerald-500/30">
                    <CheckCircle2 className="w-3 h-3" /> Saved
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  )
}
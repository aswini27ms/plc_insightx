export const fileTypes = [
  { id: 'LD',  name: 'Ladder Diagram',         color: '#00E5FF', icon: 'ladder',   ext: '.ld'  },
  { id: 'ST',  name: 'Structured Text',        color: '#A855F7', icon: 'code',     ext: '.st'  },
  { id: 'FBD', name: 'Function Block Diagram', color: '#00FFD5', icon: 'nodes',    ext: '.fbd' },
  { id: 'SFC', name: 'Sequential Function',    color: '#39FF14', icon: 'process',  ext: '.sfc' },
  { id: 'IL',  name: 'Instruction List',       color: '#FFB800', icon: 'terminal', ext: '.il'  }
]

export const sampleNarrative = `Motor M1 starts when proximity sensor S1 detects an object on the conveyor and the emergency-stop circuit remains inactive. After a 2-second debounce by timer T1, the system asserts output Q1 (motor contactor) and increments counter C1.

Once counter C1 reaches the configured batch size (default: 50), the system de-energizes Q1, transitions to the "BATCH_COMPLETE" state, and signals output Q2 (indicator lamp) for operator acknowledgement.

If safety relay K1 opens at any point, the program immediately drops all outputs and enters the SAFE_STOP state, requiring a manual reset via input I7.`

export const ioConditions = {
  inputs: [
    { tag: 'I0.0', name: 'Start_PB',       state: 'Active',   description: 'Operator start pushbutton' },
    { tag: 'I0.1', name: 'Stop_PB',        state: 'Inactive', description: 'Operator stop pushbutton' },
    { tag: 'I0.2', name: 'EStop',          state: 'Active',   description: 'Emergency stop (NC)' },
    { tag: 'I1.0', name: 'Prox_S1',        state: 'Active',   description: 'Proximity sensor on conveyor' },
    { tag: 'I1.4', name: 'Safety_K1',      state: 'Active',   description: 'Safety relay feedback' }
  ],
  outputs: [
    { tag: 'Q0.0', name: 'Motor_M1',       state: 'Energized', description: 'Main conveyor motor contactor' },
    { tag: 'Q0.1', name: 'Lamp_Indicator', state: 'Off',       description: 'Batch complete indicator' },
    { tag: 'Q0.2', name: 'Solenoid_V1',    state: 'Off',       description: 'Pneumatic diverter valve' }
  ]
}

export const plcConfig = {
  timers:   [
    { name: 'T1', type: 'TON', preset: '2000ms', current: '0ms', usage: 'Motor start debounce' },
    { name: 'T2', type: 'TOF', preset: '500ms',  current: '0ms', usage: 'Output hold delay' },
    { name: 'T3', type: 'TON', preset: '15000ms',current: '0ms', usage: 'Cycle timeout watchdog' }
  ],
  counters: [
    { name: 'C1', type: 'CTU', preset: 50, current: 12, usage: 'Batch piece counter' },
    { name: 'C2', type: 'CTD', preset: 10, current: 4,  usage: 'Reject downcounter' }
  ],
  variables: [
    { name: 'batch_size',      type: 'INT',  scope: 'Global', value: '50' },
    { name: 'cycle_active',    type: 'BOOL', scope: 'Global', value: 'TRUE' },
    { name: 'fault_code',      type: 'WORD', scope: 'Global', value: '16#0000' },
    { name: 'production_count',type: 'DINT', scope: 'Global', value: '14823' }
  ]
}

export const aiInsights = [
  { severity: 'warning', title: 'Timer T3 may create bottleneck',
    detail: 'T3 (15s) is referenced inside a critical path. Consider parallelizing or reducing preset for higher throughput.' },
  { severity: 'info', title: 'Redundant rung detected',
    detail: 'Rung 12 and Rung 18 evaluate the same condition (I0.2 AND I1.4). Merge to reduce scan time.' },
  { severity: 'success', title: 'Safety interlock verified',
    detail: 'All E-stop paths drop power within one scan cycle. Compliant with IEC 60204-1 Cat. 3.' },
  { severity: 'critical', title: 'Unbounded loop suspected',
    detail: 'WHILE loop at line 142 has no explicit exit condition tied to a watchdog. Recommend hard limit.' }
]

export const recentFiles = [
  { id: 1, name: 'conveyor_main.st',     type: 'ST',  size: '24.6 KB', date: '2 min ago',  status: 'Completed', accuracy: 96 },
  { id: 2, name: 'batch_control.ld',     type: 'LD',  size: '8.2 KB',  date: '1 hour ago', status: 'Completed', accuracy: 92 },
  { id: 3, name: 'safety_interlock.fbd', type: 'FBD', size: '15.4 KB', date: 'Today',      status: 'Completed', accuracy: 98 },
  { id: 4, name: 'palletizer.sfc',       type: 'SFC', size: '32.1 KB', date: 'Yesterday',  status: 'Completed', accuracy: 89 },
  { id: 5, name: 'legacy_routine.il',    type: 'IL',  size: '4.0 KB',  date: '2 days ago', status: 'Completed', accuracy: 84 }
]

export const fileTypeDistribution = [
  { name: 'ST',  value: 38, color: '#A855F7' },
  { name: 'LD',  value: 28, color: '#00E5FF' },
  { name: 'FBD', value: 16, color: '#00FFD5' },
  { name: 'SFC', value: 12, color: '#39FF14' },
  { name: 'IL',  value: 6,  color: '#FFB800' }
]

export const processingTrend = [
  { day: 'Mon', files: 8,  accuracy: 91 },
  { day: 'Tue', files: 14, accuracy: 93 },
  { day: 'Wed', files: 11, accuracy: 95 },
  { day: 'Thu', files: 19, accuracy: 94 },
  { day: 'Fri', files: 22, accuracy: 96 },
  { day: 'Sat', files: 9,  accuracy: 92 },
  { day: 'Sun', files: 6,  accuracy: 90 }
]

export const complexityScores = [
  { name: 'I/O',      value: 72 },
  { name: 'Logic',    value: 88 },
  { name: 'Safety',   value: 65 },
  { name: 'Timing',   value: 81 },
  { name: 'State',    value: 76 },
  { name: 'Comments', value: 54 }
]

export const consoleLines = [
  { t: '00:00.01', tag: 'INIT',   text: 'Parser engine v2.4.1 online' },
  { t: '00:00.04', tag: 'LOAD',   text: 'Loading IEC 61131-3 grammar...' },
  { t: '00:00.07', tag: 'PARSE',  text: 'Tokenizing structured text source' },
  { t: '00:00.12', tag: 'AST',    text: 'Building abstract syntax tree (412 nodes)' },
  { t: '00:00.18', tag: 'IO',     text: 'Mapping 24 inputs / 16 outputs' },
  { t: '00:00.22', tag: 'TIMER',  text: 'Extracted 3 timer instances (T1..T3)' },
  { t: '00:00.25', tag: 'COUNT',  text: 'Extracted 2 counter instances (C1, C2)' },
  { t: '00:00.31', tag: 'LOGIC',  text: 'Tracing control flow paths...' },
  { t: '00:00.38', tag: 'SAFETY', text: 'Verifying E-stop reachability — OK' },
  { t: '00:00.44', tag: 'LLM',    text: 'Generating natural-language narrative' },
  { t: '00:00.61', tag: 'DONE',   text: 'Analysis complete · confidence 96%' }
]

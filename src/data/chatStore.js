// Shared chat conversation store, backed by localStorage so chats persist
// across reloads and are visible to both the Chat page and the History page.

const KEY = 'plcx-chat-conversations'

const SEED_CONVERSATIONS = [
  {
    id: 'seed-1',
    title: 'Explain Timer T1 behavior',
    pinned: true,
    updatedAt: Date.now() - 1000 * 60 * 4,
    messages: [
      {
        role: 'user',
        content: 'Can you explain what Timer T1 does in conveyor_main.st?',
        time: Date.now() - 1000 * 60 * 5
      },
      {
        role: 'assistant',
        content:
`Timer T1 in **conveyor_main.st** is configured as a TON (On-Delay Timer) with a preset value of 2000ms (2 seconds). It serves as a motor-start debounce to prevent premature activation.

Here's how it works step-by-step:

1. When \`I0.0 (Start_PB)\` is asserted AND \`I0.2 (E-Stop)\` is inactive AND \`I1.0 (Prox_S1)\` detects an object, T1 begins counting.
2. After 2 seconds of continuous true conditions, T1.DN becomes TRUE.
3. Output \`Q0.0 (Motor_M1)\` then energizes the motor contactor.

This 2-second delay filters out mechanical bounce, ensuring the conveyor only starts when conditions are genuinely stable. Want me to walk through the rest of the rung or check for any optimization opportunities?`,
        time: Date.now() - 1000 * 60 * 4
      }
    ]
  },
  {
    id: 'seed-2',
    title: 'Safety interlock review',
    pinned: false,
    updatedAt: Date.now() - 1000 * 60 * 60 * 2,
    messages: [
      {
        role: 'user',
        content: 'Are all the safety interlocks in safety_interlock.fbd compliant with IEC 60204-1?',
        time: Date.now() - 1000 * 60 * 60 * 2 - 1000 * 60
      },
      {
        role: 'assistant',
        content:
`Based on the analysis of **safety_interlock.fbd**, here is the compliance status:

**✓ Compliant**
- E-stop chain (I0.2) drops all Q outputs within one scan cycle
- Safety relay K1 (I1.4) feedback is monitored before any RUN transition
- Manual reset (I7) is required to exit SAFE_STOP

**⚠ Recommendations**
- The watchdog timer T3 (15s) could be reduced to 10s for tighter coverage
- Consider adding a second redundant E-stop path for Category 4 compliance

Overall: IEC 60204-1 **Category 3 compliant**. Category 4 would need redundancy improvements.`,
        time: Date.now() - 1000 * 60 * 60 * 2
      }
    ]
  },
  {
    id: 'seed-3',
    title: 'Batch counter optimization',
    pinned: false,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24,
    messages: [
      {
        role: 'user',
        content: 'How can I optimize the batch counter logic?',
        time: Date.now() - 1000 * 60 * 60 * 24 - 1000 * 60
      },
      {
        role: 'assistant',
        content:
`Looking at **batch_control.ld**, here are a few optimization ideas:

1. **Combine rungs 12 and 18** — both evaluate \`(I0.2 AND I1.4)\`. Merging them shaves ~3% off scan time.
2. **Pre-compute batch_size * 0.8** as a warning threshold variable instead of computing it inline each scan.
3. **Use a CTUD** (up-down counter) instead of separate CTU/CTD pairs — half the memory footprint.

Want me to draft the refactored ladder logic for you?`,
        time: Date.now() - 1000 * 60 * 60 * 24
      }
    ]
  },
  {
    id: 'seed-4',
    title: 'What is structured text?',
    pinned: false,
    updatedAt: Date.now() - 1000 * 60 * 60 * 48,
    messages: [
      {
        role: 'user',
        content: 'Quick question — what is Structured Text and when should I use it over Ladder?',
        time: Date.now() - 1000 * 60 * 60 * 48 - 1000 * 60
      },
      {
        role: 'assistant',
        content:
`**Structured Text (ST)** is one of the five IEC 61131-3 PLC languages. It's a high-level, Pascal-like text language.

**Use ST when you have:**
- Complex math (PID calculations, statistics)
- Loops over arrays or structures
- String manipulation
- Algorithms that would be a tangled mess in ladder

**Stick with Ladder Diagram (LD) when:**
- Logic is boolean-heavy (start/stop, interlocks)
- Maintenance technicians need to read it
- You're working with discrete I/O

Most modern projects mix both — ST for the brain, LD for the muscle.`,
        time: Date.now() - 1000 * 60 * 60 * 48
      }
    ]
  }
]

export function getConversations() {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored) return JSON.parse(stored)
  } catch (e) { /* fall through */ }
  saveConversations(SEED_CONVERSATIONS)
  return SEED_CONVERSATIONS
}

export function saveConversations(convs) {
  try { localStorage.setItem(KEY, JSON.stringify(convs)) } catch (e) {}
}

export function createConversation() {
  return {
    id: 'c-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    title: 'New conversation',
    pinned: false,
    updatedAt: Date.now(),
    messages: []
  }
}

export function formatRelative(ts) {
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  const h = Math.floor(m / 60)
  const d = Math.floor(h / 24)
  if (m < 1)   return 'Just now'
  if (m < 60)  return `${m} min ago`
  if (h < 24)  return `${h} hr ago`
  if (d < 7)   return `${d} day${d > 1 ? 's' : ''} ago`
  return new Date(ts).toLocaleDateString()
}

/* ── Canned AI responses based on keywords (mock backend) ── */
export function generateAIResponse(userMessage) {
  const lower = userMessage.toLowerCase()
  if (/timer|delay|ton|tof/.test(lower))
    return `Timers in IEC 61131-3 come in three main flavors: **TON** (on-delay), **TOF** (off-delay), and **TP** (pulse). For your active program:

- **T1** — TON, 2000ms, debounces motor start
- **T2** — TOF, 500ms, output hold
- **T3** — TON, 15000ms, watchdog

Each instance keeps its own EN/ET/Q state. Which one would you like me to expand on?`

  if (/counter|count|ctu|ctd/.test(lower))
    return `The program uses two counters:

- **C1 (CTU)** — counts up to the batch preset (50). Triggers BATCH_COMPLETE.
- **C2 (CTD)** — downcounter for rejects. Reset by I3.0.

Counters are scan-edge sensitive, so a held input only counts once. Need me to trace the reset logic?`

  if (/safety|estop|interlock|e-stop|emergency/.test(lower))
    return `Safety paths in the active file:

✓ **E-Stop chain (I0.2)** drops all outputs in one scan
✓ **Safety relay K1 (I1.4)** must be healthy for RUN
✓ **Watchdog T3 (15s)** forces SAFE_STOP on cycle overrun

Currently rated **IEC 60204-1 Category 3 compliant**. Anything specific you want audited?`

  if (/optimize|optimi[sz]ation|improve|performance/.test(lower))
    return `Three quick wins I'd suggest:

1. **Merge redundant rungs** — rung 12 and rung 18 evaluate the same condition. Combining saves scan cycles.
2. **Cache the batch_size threshold** instead of recomputing each scan.
3. **Reduce T3 watchdog** from 15s → 10s for tighter fault detection.

Want me to generate the refactored code?`

  if (/explain|what (is|does|are)|how does/.test(lower))
    return `Happy to explain. Could you point me at a specific element — a rung number, tag, timer name, or block? I can dig into:

- Boolean logic in any rung
- Timer / counter behavior
- I/O mappings
- State transitions
- Safety interlocks

Or paste a snippet and I'll walk you through it line by line.`

  return `I can help with anything related to your PLC programs — explaining logic, auditing safety, suggesting optimizations, or just answering IEC 61131-3 questions.

Currently analyzing: **conveyor_main.st** (96% confidence). What would you like to know?`
}

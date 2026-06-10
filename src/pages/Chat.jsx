import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageSquare, Search, Plus, Send, Sparkles, User, Bot,
  Pin, Trash2, Copy, Check, MoreHorizontal
} from 'lucide-react'
import {
  getConversations, saveConversations, createConversation,
  formatRelative, generateAIResponse
} from '../data/chatStore'

const SUGGESTED_PROMPTS = [
  { icon: Sparkles, label: 'Explain Timer T1', text: 'Explain how Timer T1 works in the active program' },
  { icon: Sparkles, label: 'Audit safety',     text: 'Audit the safety interlocks for IEC 60204-1 compliance' },
  { icon: Sparkles, label: 'Find optimizations', text: 'What can I optimize in the current PLC logic?' },
  { icon: Sparkles, label: 'Counter logic',     text: 'Walk me through the batch counter logic step by step' }
]

export default function Chat() {
  const [conversations, setConversations] = useState(() => getConversations())
  const [activeId, setActiveId] = useState(conversations[0]?.id || null)
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [query, setQuery] = useState('')
  const [copiedMsgId, setCopiedMsgId] = useState(null)
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  const active = conversations.find(c => c.id === activeId)
  const filtered = conversations
    .filter(c => c.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b.pinned - a.pinned) || (b.updatedAt - a.updatedAt))

  /* Persist whenever conversations change */
  useEffect(() => { saveConversations(conversations) }, [conversations])

  /* Auto-scroll to bottom on new message */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [active?.messages.length, isStreaming])

  /* Auto-resize textarea */
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'
  }, [input])

  const newChat = () => {
    const conv = createConversation()
    setConversations(prev => [conv, ...prev])
    setActiveId(conv.id)
    setInput('')
  }

  const deleteChat = (id) => {
    setConversations(prev => {
      const next = prev.filter(c => c.id !== id)
      if (activeId === id) setActiveId(next[0]?.id || null)
      return next
    })
  }

  const togglePin = (id) => {
    setConversations(prev =>
      prev.map(c => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    )
  }

  const updateActive = (updater) => {
    setConversations(prev =>
      prev.map(c => (c.id === activeId ? updater(c) : c))
    )
  }

  const sendMessage = async (text) => {
    const userText = (text ?? input).trim()
    if (!userText || isStreaming) return

    let convId = activeId
    if (!convId) {
      const conv = createConversation()
      setConversations(prev => [conv, ...prev])
      setActiveId(conv.id)
      convId = conv.id
    }

    const userMsg = { role: 'user', content: userText, time: Date.now() }
    setConversations(prev => prev.map(c => {
      if (c.id !== convId) return c
      const isFirst = c.messages.length === 0
      return {
        ...c,
        title: isFirst ? userText.slice(0, 48) + (userText.length > 48 ? '...' : '') : c.title,
        messages: [...c.messages, userMsg],
        updatedAt: Date.now()
      }
    }))
    setInput('')
    setIsStreaming(true)

    /* Simulate streaming AI response */
    const fullResponse = generateAIResponse(userText)
    const assistantMsg = { role: 'assistant', content: '', time: Date.now() }
    setConversations(prev => prev.map(c =>
      c.id === convId ? { ...c, messages: [...c.messages, assistantMsg] } : c
    ))

    // Stream word by word
    const words = fullResponse.split(' ')
    for (let i = 0; i < words.length; i++) {
      await new Promise(r => setTimeout(r, 18 + Math.random() * 22))
      setConversations(prev => prev.map(c => {
        if (c.id !== convId) return c
        const msgs = [...c.messages]
        msgs[msgs.length - 1] = {
          ...msgs[msgs.length - 1],
          content: words.slice(0, i + 1).join(' ')
        }
        return { ...c, messages: msgs, updatedAt: Date.now() }
      }))
    }
    setIsStreaming(false)
  }

  const copyMsg = (id, content) => {
    navigator.clipboard?.writeText(content)
    setCopiedMsgId(id)
    setTimeout(() => setCopiedMsgId(null), 1500)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="page-fade-in flex h-[calc(100vh-4rem)]">
      {/* ── Conversation list ── */}
      <aside className="w-72 shrink-0 border-r dark:border-white/5 border-slate-200
                        dark:bg-white/[0.015] bg-white/40 flex flex-col">
        <div className="p-4 border-b dark:border-white/5 border-slate-200 space-y-3">
          <button
            onClick={newChat}
            className="w-full btn-solid justify-center py-2 text-sm"
          >
            <Plus className="w-4 h-4" /> New Chat
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full h-9 pl-8 pr-3 rounded-lg bg-white/[0.04] border border-white/10
                         outline-none text-xs placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
          {filtered.length === 0 && (
            <p className="text-center text-xs dark:text-slate-500 text-slate-400 py-8 px-3">
              No conversations match.
            </p>
          )}
          {filtered.map(c => (
            <ConversationItem
              key={c.id}
              conv={c}
              isActive={c.id === activeId}
              onClick={() => setActiveId(c.id)}
              onPin={() => togglePin(c.id)}
              onDelete={() => deleteChat(c.id)}
            />
          ))}
        </div>

        <div className="p-3 border-t dark:border-white/5 border-slate-200 text-[10px] font-mono
                        dark:text-slate-500 text-slate-500 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          AI ASSISTANT · INSIGHT-V3
        </div>
      </aside>

      {/* ── Main conversation ── */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-6 py-4 border-b dark:border-white/5 border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-gradient flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="heading-display font-bold text-base truncate">
              {active?.title || 'Industrial Assistant'}
            </h2>
            <p className="text-[11px] font-mono dark:text-slate-400 text-slate-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Online · Context: conveyor_main.st
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {!active || active.messages.length === 0 ? (
            <EmptyState onSelectPrompt={p => sendMessage(p)} />
          ) : (
            <div className="max-w-3xl mx-auto px-4 lg:px-8 py-6 space-y-6">
              {active.messages.map((m, i) => (
                <MessageBubble
                  key={i}
                  message={m}
                  msgId={`${active.id}-${i}`}
                  onCopy={copyMsg}
                  copied={copiedMsgId === `${active.id}-${i}`}
                  isLast={i === active.messages.length - 1}
                  isStreaming={isStreaming && i === active.messages.length - 1 && m.role === 'assistant'}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t dark:border-white/5 border-slate-200 p-4 dark:bg-white/[0.01] bg-white/40">
          <div className="max-w-3xl mx-auto">
            <div className="relative neon-border rounded-xl p-2 flex gap-2 items-end">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={isStreaming ? 'AI is responding...' : 'Ask anything about your PLC programs...'}
                disabled={isStreaming}
                rows={1}
                className="flex-1 resize-none bg-transparent outline-none px-3 py-2 text-sm leading-relaxed
                           placeholder:text-slate-500 disabled:opacity-60"
                style={{ maxHeight: '160px' }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isStreaming}
                className="w-9 h-9 rounded-lg bg-accent-gradient flex items-center justify-center
                           disabled:opacity-40 disabled:cursor-not-allowed transition-all
                           hover:-translate-y-0.5 shrink-0"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
            <p className="text-[10px] font-mono dark:text-slate-500 text-slate-500 mt-2 text-center">
              AI responses are simulated for the hackathon demo · Enter to send · Shift+Enter for newline
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

/* ──────────────────────────────────────────────── */
function ConversationItem({ conv, isActive, onClick, onPin, onDelete }) {
  const [hover, setHover] = useState(false)
  const last = conv.messages[conv.messages.length - 1]

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`w-full text-left p-2.5 rounded-lg transition-all relative group
                  ${isActive
                    ? 'bg-[rgba(var(--accent-primary-rgb),0.10)] border border-[rgba(var(--accent-primary-rgb),0.30)]'
                    : 'hover:dark:bg-white/[0.03] hover:bg-slate-50 border border-transparent'}`}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex items-center gap-1.5 min-w-0">
          {conv.pinned && <Pin className="w-3 h-3 text-amber-500 shrink-0" fill="currentColor" />}
          <p className={`text-sm truncate font-medium
                         ${isActive ? 'text-[color:var(--accent-primary)]' : ''}`}>
            {conv.title}
          </p>
        </div>
      </div>
      {last && (
        <p className="text-[11px] dark:text-slate-500 text-slate-500 line-clamp-1">
          {last.role === 'user' ? 'You: ' : ''}{last.content}
        </p>
      )}
      <p className="text-[10px] font-mono dark:text-slate-600 text-slate-400 mt-1">
        {formatRelative(conv.updatedAt)}
      </p>

      {/* Hover actions */}
      {hover && (
        <div className="absolute right-1.5 top-1.5 flex gap-0.5 dark:bg-bg-deep/90 bg-white/95
                        border dark:border-white/10 border-slate-200 rounded-md p-0.5 backdrop-blur-sm">
          <span
            role="button"
            onClick={(e) => { e.stopPropagation(); onPin() }}
            className="w-6 h-6 rounded flex items-center justify-center
                       hover:dark:bg-white/10 hover:bg-slate-100 dark:text-slate-400 text-slate-500"
          >
            <Pin className="w-3 h-3" />
          </span>
          <span
            role="button"
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="w-6 h-6 rounded flex items-center justify-center
                       hover:dark:bg-red-500/20 hover:bg-red-50 hover:text-red-500
                       dark:text-slate-400 text-slate-500"
          >
            <Trash2 className="w-3 h-3" />
          </span>
        </div>
      )}
    </button>
  )
}

/* ──────────────────────────────────────────────── */
function MessageBubble({ message, msgId, onCopy, copied, isStreaming }) {
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0
                       ${isUser
                         ? 'bg-slate-200 dark:bg-white/10'
                         : 'bg-accent-gradient'}`}>
        {isUser
          ? <User className="w-4 h-4 dark:text-slate-300 text-slate-600" />
          : <Bot className="w-4 h-4 text-white" />}
      </div>
      <div className={`group max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed
                         ${isUser
                           ? 'bg-[rgba(var(--accent-primary-rgb),0.10)] border border-[rgba(var(--accent-primary-rgb),0.25)] rounded-tr-sm'
                           : 'neon-border rounded-tl-sm'}`}>
          <FormattedContent content={message.content} />
          {isStreaming && (
            <motion.span
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="inline-block w-1.5 h-3.5 ml-0.5 bg-[color:var(--accent-primary)] align-middle rounded-sm"
            />
          )}
        </div>
        {!isStreaming && (
          <div className={`flex items-center gap-2 mt-1 px-1 ${isUser ? 'flex-row-reverse' : ''}`}>
            <span className="text-[10px] font-mono dark:text-slate-500 text-slate-500">
              {new Date(message.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {!isUser && (
              <button
                onClick={() => onCopy(msgId, message.content)}
                className="opacity-0 group-hover:opacity-100 text-[10px] font-mono
                           dark:text-slate-400 text-slate-500 hover:text-[color:var(--accent-primary)]
                           flex items-center gap-1 transition-opacity"
              >
                {copied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

/* Minimal markdown-ish renderer: **bold**, `code`, lists, paragraphs */
function FormattedContent({ content }) {
  const renderInline = (text) => {
    // Split by code spans and bold
    const parts = []
    let i = 0
    while (i < text.length) {
      if (text[i] === '`') {
        const end = text.indexOf('`', i + 1)
        if (end > -1) {
          parts.push({ type: 'code', text: text.slice(i + 1, end) })
          i = end + 1; continue
        }
      }
      if (text[i] === '*' && text[i + 1] === '*') {
        const end = text.indexOf('**', i + 2)
        if (end > -1) {
          parts.push({ type: 'bold', text: text.slice(i + 2, end) })
          i = end + 2; continue
        }
      }
      // Plain text run
      let j = i
      while (j < text.length && text[j] !== '`' && !(text[j] === '*' && text[j + 1] === '*')) j++
      parts.push({ type: 'text', text: text.slice(i, j) })
      i = j
    }
    return parts.map((p, k) => {
      if (p.type === 'code')
        return <code key={k} className="px-1.5 py-0.5 rounded text-[12px] font-mono
                                         dark:bg-white/10 bg-slate-200/80 dark:text-cyan-300 text-cyan-700">{p.text}</code>
      if (p.type === 'bold')
        return <strong key={k} className="font-semibold dark:text-white text-slate-900">{p.text}</strong>
      return <span key={k}>{p.text}</span>
    })
  }

  const blocks = content.split('\n\n')
  return (
    <div className="space-y-2.5">
      {blocks.map((block, i) => {
        // List detection: lines starting with - or 1.
        const lines = block.split('\n')
        const isOrdered = lines.every(l => /^\d+\.\s/.test(l.trim()))
        const isUnordered = lines.every(l => /^[-•✓⚠]\s/.test(l.trim()))

        if (isOrdered) {
          return (
            <ol key={i} className="list-decimal pl-5 space-y-1">
              {lines.map((l, j) => (
                <li key={j}>{renderInline(l.replace(/^\d+\.\s/, ''))}</li>
              ))}
            </ol>
          )
        }
        if (isUnordered) {
          return (
            <ul key={i} className="space-y-1">
              {lines.map((l, j) => {
                const marker = l.trim()[0]
                const rest = l.trim().slice(2)
                return (
                  <li key={j} className="flex gap-2">
                    <span className={`shrink-0 ${
                      marker === '✓' ? 'text-emerald-500' :
                      marker === '⚠' ? 'text-amber-500' :
                      'dark:text-slate-500 text-slate-500'
                    }`}>{marker === '-' || marker === '•' ? '•' : marker}</span>
                    <span>{renderInline(rest)}</span>
                  </li>
                )
              })}
            </ul>
          )
        }
        return <p key={i}>{renderInline(block)}</p>
      })}
    </div>
  )
}

/* ──────────────────────────────────────────────── */
function EmptyState({ onSelectPrompt }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-6 max-w-2xl mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-accent-gradient flex items-center justify-center mb-5">
        <MessageSquare className="w-7 h-7 text-white" />
      </div>
      <h2 className="heading-display text-2xl font-bold mb-2">
        Ask your <span className="text-gradient">Industrial Assistant</span>
      </h2>
      <p className="text-sm dark:text-slate-400 text-slate-500 max-w-md mb-8">
        Explain rungs, audit safety logic, optimize timers — anything related to your IEC 61131-3 programs.
      </p>

      <div className="grid sm:grid-cols-2 gap-3 w-full max-w-xl">
        {SUGGESTED_PROMPTS.map((p, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            onClick={() => onSelectPrompt(p.text)}
            className="text-left p-3.5 neon-border hover:-translate-y-0.5 transition-transform"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <p.icon className="w-3.5 h-3.5 text-[color:var(--accent-primary)]" />
              <p className="text-[11px] font-mono uppercase tracking-widest text-[color:var(--accent-primary)]">
                {p.label}
              </p>
            </div>
            <p className="text-xs dark:text-slate-300 text-slate-700">{p.text}</p>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

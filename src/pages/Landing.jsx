import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  History as HistoryIcon, Search, MessageSquare, Pin, Trash2,
  ArrowRight, Clock, Hash
} from 'lucide-react'
import {
  getConversations, saveConversations, formatRelative
} from '../data/chatStore'

export default function HistoryPage() {
  const [conversations, setConversations] = useState(() => getConversations())
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()

  useEffect(() => { saveConversations(conversations) }, [conversations])

  const groupByDate = () => {
    const now = Date.now()
    const day = 86400000
    const groups = { today: [], yesterday: [], week: [], older: [] }
    conversations
      .filter(c => c.title.toLowerCase().includes(query.toLowerCase()))
      .filter(c => filter === 'all' || (filter === 'pinned' && c.pinned))
      .sort((a, b) => (b.pinned - a.pinned) || (b.updatedAt - a.updatedAt))
      .forEach(c => {
        const diff = now - c.updatedAt
        if (diff < day)         groups.today.push(c)
        else if (diff < 2 * day) groups.yesterday.push(c)
        else if (diff < 7 * day) groups.week.push(c)
        else                     groups.older.push(c)
      })
    return groups
  }

  const groups = groupByDate()
  const totalShown = Object.values(groups).flat().length

  const togglePin = (id) =>
    setConversations(prev => prev.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c))

  const deleteConv = (id) => {
    if (window.confirm('Delete this conversation?'))
      setConversations(prev => prev.filter(c => c.id !== id))
  }

  const openChat = (id) => {
    // Store the active conversation id so Chat page can open it
    try { localStorage.setItem('plcx-open-conv', id) } catch {}
    navigate('/chat')
  }

  return (
    <div className="page-fade-in p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
          <HistoryIcon className="w-3.5 h-3.5" /> Conversation Archive
        </p>
        <h1 className="heading-display text-3xl lg:text-4xl font-bold">
          Chat <span className="text-gradient">History</span>
        </h1>
        <p className="dark:text-slate-400 text-slate-500 mt-2 text-sm">
          Every conversation you've had with the Industrial Assistant.
          {conversations.length > 0 && ` ${conversations.length} total.`}
        </p>
      </div>

      {/* Search + filter */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full h-10 pl-10 pr-3 rounded-lg bg-white/[0.04] border border-white/10
                       outline-none text-sm placeholder:text-slate-500"
          />
        </div>
        <div className="flex gap-1.5 p-1 rounded-lg dark:bg-white/[0.03] bg-slate-100
                         border dark:border-white/5 border-slate-200">
          {[
            { id: 'all',    label: 'All' },
            { id: 'pinned', label: 'Pinned' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
                          ${filter === f.id
                            ? 'bg-[color:var(--accent-primary)] text-white'
                            : 'dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => navigate('/chat')}
          className="btn-solid text-xs py-2"
        >
          <MessageSquare className="w-3.5 h-3.5" /> New Chat
        </button>
      </div>

      {totalShown === 0 ? (
        <div className="neon-border p-12 text-center">
          <MessageSquare className="w-10 h-10 mx-auto mb-3 dark:text-slate-600 text-slate-400" />
          <p className="font-medium mb-1">No conversations found</p>
          <p className="text-sm dark:text-slate-400 text-slate-500">
            {query ? 'Try a different search term.' : 'Start a chat to populate your history.'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries({
            today:     'Today',
            yesterday: 'Yesterday',
            week:      'Previous 7 days',
            older:     'Older'
          }).map(([key, label]) => {
            const items = groups[key]
            if (items.length === 0) return null
            return (
              <div key={key}>
                <h3 className="text-[11px] font-mono uppercase tracking-widest
                                dark:text-slate-400 text-slate-500 mb-3 flex items-center gap-2">
                  <Clock className="w-3 h-3" /> {label} · {items.length}
                </h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {items.map((c, i) => (
                    <ConversationCard
                      key={c.id}
                      conv={c}
                      index={i}
                      onOpen={() => openChat(c.id)}
                      onPin={() => togglePin(c.id)}
                      onDelete={() => deleteConv(c.id)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ConversationCard({ conv, index, onOpen, onPin, onDelete }) {
  const last = conv.messages[conv.messages.length - 1]
  const userMsgCount = conv.messages.filter(m => m.role === 'user').length

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="neon-border p-4 group cursor-pointer relative"
      onClick={onOpen}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-accent-gradient flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              {conv.pinned && <Pin className="w-3 h-3 text-amber-500 shrink-0" fill="currentColor" />}
              <p className="font-medium truncate">{conv.title}</p>
            </div>
            <p className="text-[11px] font-mono dark:text-slate-500 text-slate-500 mt-0.5
                          flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatRelative(conv.updatedAt)}</span>
              <span className="flex items-center gap-1"><Hash className="w-3 h-3" />{userMsgCount} message{userMsgCount !== 1 ? 's' : ''}</span>
            </p>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onPin() }}
            className="w-7 h-7 rounded-md border dark:border-white/10 border-slate-200
                       hover:border-amber-500 hover:text-amber-500
                       dark:text-slate-400 text-slate-500 flex items-center justify-center transition-all"
            title={conv.pinned ? 'Unpin' : 'Pin'}
          >
            <Pin className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="w-7 h-7 rounded-md border dark:border-white/10 border-slate-200
                       hover:border-red-500 hover:text-red-500
                       dark:text-slate-400 text-slate-500 flex items-center justify-center transition-all"
            title="Delete"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {last && (
        <p className="text-xs dark:text-slate-400 text-slate-500 line-clamp-2 pl-12 mb-2">
          <span className="font-mono text-[10px] dark:text-slate-500 text-slate-500 mr-1">
            {last.role === 'user' ? 'YOU:' : 'AI:'}
          </span>
          {last.content}
        </p>
      )}

      <div className="pl-12 flex items-center justify-between">
        <span className="text-[10px] font-mono dark:text-slate-500 text-slate-500">
          {conv.messages.length} total turn{conv.messages.length !== 1 ? 's' : ''}
        </span>
        <span className="text-[11px] font-mono text-[color:var(--accent-primary)] flex items-center gap-1
                         opacity-0 group-hover:opacity-100 transition-opacity">
          Open <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </motion.div>
  )
}

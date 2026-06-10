import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext()

/* Helper: hex → "r, g, b" string for use in rgba() with CSS vars */
const hexToRgb = (hex) => {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

const ACCENTS = {
  blue:   { name: 'Neon Blue',    primary: '#00E5FF', secondary: '#A855F7' },
  purple: { name: 'Neon Purple',  primary: '#A855F7', secondary: '#00E5FF' },
  green:  { name: 'Signal Green', primary: '#39FF14', secondary: '#00FFD5' },
  cyan:   { name: 'Cyber Cyan',   primary: '#00FFD5', secondary: '#00E5FF' }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('plcx-theme') || 'dark')
  const [accent, setAccent] = useState(() => localStorage.getItem('plcx-accent') || 'blue')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('plcx-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('plcx-accent', accent)
    const a = ACCENTS[accent]
    const root = document.documentElement.style

    root.setProperty('--accent-primary',       a.primary)
    root.setProperty('--accent-secondary',     a.secondary)
    root.setProperty('--accent-primary-rgb',   hexToRgb(a.primary))
    root.setProperty('--accent-secondary-rgb', hexToRgb(a.secondary))
  }, [accent])

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, accent, setAccent, accents: ACCENTS }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
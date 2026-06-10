/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        sans: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        bg: {
          deep: '#08090D',
          graphite: '#111827',
          panel: '#0E1117'
        },
        neon: {
          blue: '#00E5FF',
          purple: '#A855F7',
          cyan: '#00FFD5',
          green: '#39FF14',
          amber: '#FFB800',
          red: '#FF3D71'
        }
      },
      boxShadow: {
        // Very subtle — closer to professional elevation than neon flare.
        'neon-blue':   '0 2px 8px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 229, 255, 0.08)',
        'neon-purple': '0 2px 8px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(168, 85, 247, 0.08)',
        'neon-cyan':   '0 2px 8px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 255, 213, 0.08)',
        'neon-green':  '0 2px 8px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(57, 255, 20, 0.08)',
        'inner-glow':  'inset 0 0 12px rgba(0, 229, 255, 0.03)',
        'card':        '0 1px 3px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.2)',
        'card-hover':  '0 4px 12px rgba(0, 0, 0, 0.35), 0 2px 4px rgba(0, 0, 0, 0.2)'
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(0,229,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,0.04) 1px, transparent 1px)",
        'radial-fade': 'radial-gradient(ellipse at center, transparent 0%, #08090D 70%)'
      },
      animation: {
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'border-flow': 'border-flow 10s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 4s ease-in-out infinite',
        'grid-move': 'grid-move 30s linear infinite'
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '0.4' },
          '50%':      { opacity: '0.8' }
        },
        'border-flow': {
          '0%':   { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-10px)' }
        },
        'scan': {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' }
        },
        'grid-move': {
          '0%':   { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '50px 50px' }
        }
      }
    }
  },
  plugins: []
}
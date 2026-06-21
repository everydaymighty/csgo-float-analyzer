/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cs: {
          bg: '#0a0a0c',
          surface: '#111116',
          card: '#16161e',
          border: '#24242f',
          muted: '#2e2e3a',
          text: '#e8e8f0',
          subtle: '#6b6b80',
          orange: '#ff6b1a',
          gold: '#ffd700',
          blue: '#4a9eff',
        },
        rarity: {
          consumer: '#b0b0b0',
          industrial: '#5e98d9',
          milspec: '#4b69ff',
          restricted: '#8847ff',
          classified: '#d32ce6',
          covert: '#eb4b4b',
          contraband: '#e4ae39',
        },
        wear: {
          fn: '#22c55e',
          mw: '#86efac',
          ft: '#fbbf24',
          ww: '#f97316',
          bs: '#ef4444',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}

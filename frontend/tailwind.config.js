/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0f',
        surface: '#0f0f1a',
        card: '#13131f',
        border: '#1e1e35',
        neon: '#00ff95',
        neon2: '#00d4ff',
        neon3: '#bf00ff',
        neon4: '#ff6b35',
        text: '#e8e8f0',
        muted: '#5a5a7a',
        danger: '#ff3860',
        gold: '#ffd700',
      },
      fontFamily: {
        title: ['Orbitron', 'sans-serif'],
        body: ['Rajdhani', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'neon-grid': 'linear-gradient(rgba(0,255,149,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,149,0.03) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '60px 60px',
      },
      boxShadow: {
        'neon': '0 0 10px rgba(0,255,149,0.3), 0 0 20px rgba(0,255,149,0.1)',
        'neon2': '0 0 10px rgba(0,212,255,0.3), 0 0 20px rgba(0,212,255,0.1)',
        'neon3': '0 0 10px rgba(191,0,255,0.3), 0 0 20px rgba(191,0,255,0.1)',
        'neon4': '0 0 10px rgba(255,107,53,0.3), 0 0 20px rgba(255,107,53,0.1)',
      },
      animation: {
        'pulse-neon': 'pulse-neon 2s ease-in-out infinite',
        'glow': 'glow 1.5s ease-in-out infinite alternate',
        'slide-up': 'slide-up 0.3s ease-out',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        'glow': {
          '0%': { boxShadow: '0 0 5px rgba(0,255,149,0.2), 0 0 10px rgba(0,255,149,0.1)' },
          '100%': { boxShadow: '0 0 20px rgba(0,255,149,0.5), 0 0 40px rgba(0,255,149,0.2)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

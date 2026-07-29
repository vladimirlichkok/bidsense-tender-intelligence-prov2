/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bidsense: {
          primary: '#0f172a',      // Slate-900
          secondary: '#1e293b',    // Slate-800
          surface: '#334155',      // Slate-700
          accent: '#b45309',       // Amber-600
          gold: '#d97706',         // Amber-500
          goldLight: '#fbbf24',    // Amber-400
          border: '#475569',       // Slate-600
          text: '#f1f5f9',         // Slate-100
          textMuted: '#94a3b8',    // Slate-400
          success: '#10b981',      // Emerald-500
          warning: '#f59e0b',      // Amber-500
          error: '#ef4444',        // Red-500
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'slide-down': 'slideDown 0.2s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
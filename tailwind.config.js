/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 旧 token（兼容现有组件，逐步替换）
        'fire-bg': '#0a0e18',
        'fire-panel': '#161c2e',
        'fire-danger': '#ef4444',
        'fire-safe': '#14b8a6',
        'fire-warning': '#f59e0b',
        'fire-text': '#e5e7eb',

        // 新设计系统 token（mockup v0.1）
        'bg-deep': '#06080f',
        'bg-mid': '#0d1220',
        'bg-elev': '#161c2e',
        'fire': '#f97316',
        'fire-deep': '#c2410c',
        'danger': '#ef4444',
        'warn': '#f59e0b',
        'safe': '#14b8a6',
        'info': '#38bdf8',
        'cond': '#fbbf24',
        'text-mute': '#9ca3af',
        'text-dim': '#6b7280',

        // 新增色板（ui-mockup v0.2）
        'line': 'rgba(255,255,255,0.06)',
        'line-strong': 'rgba(255,255,255,0.12)',
        'glass': 'rgba(13, 18, 32, 0.7)',
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"Source Han Sans CN"', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-warn': 'pulseWarn 1.6s ease-in-out infinite',
        'time-pulse': 'timePulse 2s linear infinite',
        'drift': 'drift 8s ease-in-out infinite',
        'drift-slow': 'drift 11s ease-in-out infinite',
        'ken-burns': 'kenBurns 30s ease-in-out infinite alternate',
        'blink': 'blink 0.8s steps(1) infinite',
      },
      keyframes: {
        pulseWarn: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        timePulse: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        drift: {
          '0%, 100%': { transform: 'translateX(0) translateY(0)', opacity: '0.3' },
          '50%': { transform: 'translateX(40px) translateY(-20px)', opacity: '0.5' },
        },
        kenBurns: {
          '0%': { transform: 'scale(1.0) translate(0, 0)' },
          '100%': { transform: 'scale(1.08) translate(-1%, -1%)' },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
      },
      backdropBlur: {
        'xl-sat': '20px',
      },
    },
  },
  plugins: [],
}

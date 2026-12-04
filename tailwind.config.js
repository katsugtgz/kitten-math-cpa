/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        body: 'var(--color-background-body)',
        surface: 'var(--color-background-surface)',
        card: 'var(--color-background-card)',
        muted: 'var(--color-background-muted)',
        subtle: 'var(--color-background-subtle)',
        ink: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
        },
        line: {
          concrete: 'var(--line-concrete)',
          pictorial: 'var(--line-pictorial)',
          abstract: 'var(--line-abstract)',
          express: 'var(--line-express)',
        },
        game: {
          bg: 'var(--color-background-body)',
          'bg-dark': '#0f1216',
          surface: 'var(--color-background-surface)',
          'surface-dark': '#242b38',
          card: 'var(--color-background-card)',
          'card-dark': '#1c212b',
        },
        counter: {
          red: {
            light: '#f87171',
            DEFAULT: '#ef4444',
            dark: '#dc2626',
            shadow: '#991b1b',
          },
          black: {
            light: '#334155',
            DEFAULT: '#1e293b',
            dark: '#0f172a',
            shadow: '#020617',
          },
        },
        cpa: {
          concrete: 'var(--line-concrete)',
          pictorial: 'var(--line-pictorial)',
          abstract: 'var(--line-abstract)',
        },
        kitten: {
          orange: '#f97316',
          cream: '#fef3c7',
          slate: '#94a3b8',
          ear: '#fda4af',
          nose: '#fb7185',
        },
      },
      fontFamily: {
        sans: ['Figtree', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        inner: 'var(--radius-inner)',
        element: 'var(--radius-element)',
        container: 'var(--radius-container)',
        page: 'var(--radius-page)',
      },
      boxShadow: {
        low: 'var(--shadow-low)',
        med: 'var(--shadow-med)',
        high: 'var(--shadow-high)',
      },
      transitionTimingFunction: {
        standard: 'cubic-bezier(0.24, 1, 0.4, 1)',
        'spring-pop': 'cubic-bezier(0.34, 1.45, 0.64, 1)',
        'spring-ease': 'cubic-bezier(0.22, 1, 0.36, 1)',
        'spring-hover': 'cubic-bezier(0.34, 3.85, 0.64, 1)',
        'spring-close': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.84)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        celebrate: {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-10px) scale(1.04)' },
        },
        'counter-clack': {
          '0%': { transform: 'scale(1.18)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'pop-in': 'pop-in 320ms cubic-bezier(0.34, 1.45, 0.64, 1)',
        shake: 'shake 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        celebrate: 'celebrate 600ms ease-in-out infinite',
        'counter-clack': 'counter-clack 180ms cubic-bezier(0.24, 1, 0.4, 1)',
      },
    },
  },
  plugins: [],
};

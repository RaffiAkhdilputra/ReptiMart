/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#244B35',
          deep: '#173526',
          soft: '#345F47',
          50: '#F0F5F0',
        },
        sage: {
          DEFAULT: '#8FAF87',
          light: '#DCE7D6',
          pale: '#EDF3E9',
        },
        sand: {
          DEFAULT: '#E8DCC5',
          light: '#F2EADB',
          deep: '#CBB894',
        },
        cream: '#F8F8F4',
        ink: '#252B27',
        muted: '#6C756E',
        line: '#E3E6DC',
        moss: '#4F7A5B',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      borderRadius: {
        card: '1.375rem',
        xl2: '1.75rem',
      },
      spacing: {
        '4.5': '1.125rem',
        '5.5': '1.375rem',
        '6.5': '1.625rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(37, 43, 39, 0.04), 0 10px 30px -12px rgba(36, 75, 53, 0.14)',
        lift: '0 2px 4px rgba(37, 43, 39, 0.05), 0 22px 48px -20px rgba(36, 75, 53, 0.28)',
        panel: '0 1px 0 rgba(37, 43, 39, 0.04), 0 24px 60px -30px rgba(36, 75, 53, 0.2)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        'toast-in': 'toast-in 0.25s ease-out both',
        'scale-in': 'scale-in 0.2s ease-out both',
      },
    },
  },
  plugins: [],
}

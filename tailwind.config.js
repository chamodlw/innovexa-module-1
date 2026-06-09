/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-body)', 'sans-serif'],
        display: ['var(--font-display)', 'sans-serif'],
        sinhala: ['Noto Sans Sinhala', 'sans-serif'],
      },
      colors: {
        ink: {
          50:  '#f0f2f5',
          100: '#d9dee8',
          200: '#b3bccd',
          300: '#8d9bb2',
          400: '#677a97',
          500: '#4a5e80',
          600: '#364969',
          700: '#243352',
          800: '#152040',
          900: '#0a1229',
        },
        accent: {
          DEFAULT: '#1a7f5a',
          50:  '#e8f7f1',
          100: '#b8e8d4',
          200: '#7dd4b3',
          300: '#3fbc8e',
          400: '#1a9e70',
          500: '#1a7f5a',
          600: '#156146',
          700: '#104633',
          800: '#0a2c20',
          900: '#04130e',
        },
        amber: {
          DEFAULT: '#d97706',
          light: '#fef3c7',
          border: '#fcd34d',
        },
        rose: {
          DEFAULT: '#e11d48',
          light: '#fff1f2',
          border: '#fda4af',
        },
        sky: {
          DEFAULT: '#0284c7',
          light: '#e0f2fe',
          border: '#7dd3fc',
        },
        violet: {
          DEFAULT: '#7c3aed',
          light: '#ede9fe',
          border: '#c4b5fd',
        },
        orange: {
          DEFAULT: '#ea580c',
          light: '#fff7ed',
          border: '#fed7aa',
        },
        teal: {
          DEFAULT: '#0d9488',
          light: '#f0fdfa',
          border: '#99f6e4',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease forwards',
        'slide-up': 'slideUp 0.35s ease forwards',
        'spin-slow': 'spin 2s linear infinite',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.4)', opacity: '0.6' },
        },
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="black-matte"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      colors: {
        primary:  '#7c3aed',
        accent:   '#4f46e5',
        cyan:     '#06b6d4',
      },
      backdropBlur: {
        glass: '18px',
      },
      animation: {
        'pulse-glow':  'pulse-glow 3s ease-in-out infinite',
        'slide-up':    'slide-up 0.5s ease forwards',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(124, 58, 237, 0)' },
          '50%':       { boxShadow: '0 0 24px 6px rgba(124, 58, 237, 0.4)' },
        },
        'slide-up': {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to':   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0B1F3A',
        cobalt: '#1E40AF',
        sky2: '#60A5FA',
        moss: '#059669',
        amber2: '#D97706',
        mist: '#EAF0FC',
        paper: '#F6F8FD',
      },
      fontFamily: {
        display: ['Cambria', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Calibri', 'Carlito', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['Consolas', 'ui-monospace', 'monospace'],
      },
      boxShadow: { card: '0 18px 50px rgba(11,31,58,.12)', glow: '0 0 0 3px rgba(30,64,175,.12)' },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': '#08070C',
        'bg-elevated': '#0F0C16',
        'card-bg': '#15111F',
        'card-bg-alt': '#1B1628',
        'border-subtle': '#2A2338',
        'primary': '#7C3AED',
        'primary-light': '#A78BFA',
        'text-primary': '#F5F3FA',
        'text-secondary': '#9B96AC',
        'text-muted': '#6B6680',
        'success': '#34D399',
        'danger': '#F87171',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

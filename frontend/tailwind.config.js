/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        school: {
          blue:   '#1e40af',
          indigo: '#4338ca',
          green:  '#16a34a',
        }
      }
    }
  },
  plugins: [],
}

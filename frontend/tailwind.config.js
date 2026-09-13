/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        claude: {
          bg: '#0c0d10',
          sidebar: '#121318',
          card: '#181920',
          cardHover: '#1f212a',
          border: '#262833',
          borderSubtle: '#1d1f27',
          accent: '#d97757', // Claude signature terracotta/amber
          accentHover: '#c86b4c',
          indigo: '#6366f1',
          indigoLight: '#818cf8',
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chitkara: {
          red: '#C4161C',
          darkred: '#961015',
          lightred: '#FDF2F2',
          black: '#1E293B',
          gray: '#64748B'
        }
      }
    },
  },
  plugins: [],
}

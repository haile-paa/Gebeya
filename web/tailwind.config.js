// web/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: { 50: '#FAF5EA', DEFAULT: '#F2EADB', 200: '#E8DDC8', 300: '#D8C9AB' },
        ink: { DEFAULT: '#16120E', 800: '#2A241E', 600: '#51483E', 400: '#80756A' },
        burnt: { DEFAULT: '#C2500F', 600: '#A3410A', 100: '#F1D5BF' },
      },
      fontFamily: {
        kanit: ['Kanit', '"Arial Black"', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Noto Sans Ethiopic"', 'sans-serif'],
        sans: ['"Hanken Grotesk"', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

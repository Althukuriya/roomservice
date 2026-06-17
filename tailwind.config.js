/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF8F5',
        ink: '#1C1B19',
        clay: '#B5482E',
        'clay-dark': '#9A3B24',
        sage: '#7A8B7A',
        'sage-light': '#E5EAE3',
        sand: '#E8E2D8',
        brass: '#D4A24C',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

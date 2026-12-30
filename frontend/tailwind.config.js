/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        cream: '#F5F0E8',
        beige: '#EAE2D6',
        sand: '#D6CBB9',
        taupe: '#9C8D7E',
        espresso: '#4A3728',
        obsidian: '#161412',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.22em',
        widest: '0.3em',
      },
    },
  },
  plugins: [],
};

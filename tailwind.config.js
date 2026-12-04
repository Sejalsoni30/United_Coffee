/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: '#150C08',
        roast: '#23130B',
        cocoa: '#3A2115',
        caramel: '#C07A3E',
        crema: '#E2B878',
        cream: '#F3E6D1',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.18em',
        widePlus: '0.24em',
      },
      boxShadow: {
        glow: '0 0 60px -15px rgba(226, 184, 120, 0.25)',
        glass: '0 24px 48px -12px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};

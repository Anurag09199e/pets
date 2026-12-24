/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.ts', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'pw-teal': '#1F1D1B',
        'pw-teal-dark': '#12100F',
        'pw-cyan': '#F16222',
        'pw-sky': '#FBCFA5',
        'pw-sky-light': '#FFF2E8',
        'pw-app': '#FFFBF8',
        'pw-border': '#EFE7E1',
        'pw-peach': '#FFF1E6',
        'pw-rose': '#FDECEF',
        'pw-cream': '#FFF8DC',
        'pw-mint': '#ECF7EF',
        'pw-ice': '#FFF4EC',
        'pw-forest': '#1F7A4D',
      },
    },
  },
  plugins: [],
};

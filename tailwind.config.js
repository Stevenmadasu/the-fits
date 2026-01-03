/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        primary: '#000000',
        accent: '#A6A6A6',
        borders: '#EAEAEA',
      },
      borderRadius: {
        'card': '12px',
        'button': '16px',
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};

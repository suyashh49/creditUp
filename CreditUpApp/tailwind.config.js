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
        primary: "#46ec13",
        "background-light": "#f6f8f6",
        "background-dark": "#131811",
        "surface-dark": "#1c2419",
        "text-secondary": "#a3b99d",
      },
    },
  },
  plugins: [],
}
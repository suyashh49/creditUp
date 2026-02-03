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
        // Primary brand color (consistent across themes)
        primary: "#46ec13",

        // Dark theme colors
        "background-dark": "#131811",
        "surface-dark": "#1c2419",
        "surface-highlight-dark": "#2a3528",
        "text-secondary": "#a3b99d",

        // Light theme colors (from reference design)
        "background-light": "#f6f8f6",
        "surface-light": "#ffffff",
        "surface-highlight-light": "#f3f4f6",
        "text-primary-light": "#171717",
        "text-secondary-light": "#737373",
        "border-light": "#e5e5e5",
      },
    },
  },
  plugins: [],
}
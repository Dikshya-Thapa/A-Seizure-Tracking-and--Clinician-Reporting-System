/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"IBM Plex Sans"', "system-ui", "sans-serif"] },
      colors: {
        brand: { 50: "#F4F1FA", 100: "#EAE4F5", 200: "#D5CAEA", 500: "#7A5FB0", 600: "#6B4FA0", 700: "#5A4189" },
        surface: "#F8F7FB",
        ink: { DEFAULT: "#1F1B2E", muted: "#6B6880" },
        line: "#E6E3EE",
        danger: { 50: "#FDF0F0", 100: "#FADCDC", 600: "#C2413B", 700: "#A8332D" },
        success: { 50: "#EDF7F0", 600: "#2F855A" },
      },
      boxShadow: { card: "0 1px 2px rgba(31,27,46,0.05), 0 4px 16px rgba(31,27,46,0.04)" },
    },
  },
  // Keep Tailwind's reset off so your existing pages keep their look
  corePlugins: { preflight: false },
  plugins: [],
};
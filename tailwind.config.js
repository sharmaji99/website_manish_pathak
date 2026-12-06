/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./js/**/*.js"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        serif: ["Noto Serif Devanagari", "serif"],
      },
      colors: { warm: "#f8f5ef", ink: "#1f1a17", accent: "#7b1e2b" },
      boxShadow: {
        soft: "0 14px 38px rgba(24, 16, 9, 0.09)",
        lift: "0 22px 50px rgba(123, 30, 43, 0.16)",
      },
    },
  },
};

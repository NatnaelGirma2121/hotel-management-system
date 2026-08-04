/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#12181B",
        parchment: "#ECE7DC",
        brass: {
          DEFAULT: "#B08D57",
          light: "#CBA876",
          dark: "#8C6E42",
        },
        teal: {
          DEFAULT: "#1F3A3D",
          light: "#2C4E52",
        },
        ember: "#8A3324",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      letterSpacing: {
        widest2: "0.28em",
      },
    },
  },
  plugins: [],
};

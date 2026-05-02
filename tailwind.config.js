/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      colors: {
        surface: {
          DEFAULT: "#000000",
          raised: "#1C1C1E",
          card: "#1C1C1E",
          border: "#38383A",
        },
        accent: "#FFFFFF",
        muted: "#8E8E93",
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#ffffff",
        bone: "#1d1d1f",
        paper: "#f5f5f7",
        muted: "#6e6e73",
        ember: "#8e8e93",
        signal: "#1d1d1f",
        steel: "#5a8fbc",
      },
      fontFamily: {
        // One family everywhere, like Stripe / Airbnb: weights 400, 500, 600 only.
        display: ['"Instrument Sans Variable"', "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        sans: ['"Instrument Sans Variable"', "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        serif: ['"Instrument Sans Variable"', "-apple-system", "system-ui", "sans-serif"],
      },
      // Tailwind 3 only ships 5-step opacities; without these the /12, /14, /18…
      // modifiers used across the site are dropped and borders fall back to gray-200.
      opacity: {
        12: "0.12",
        14: "0.14",
        18: "0.18",
        58: "0.58",
        62: "0.62",
        72: "0.72",
        78: "0.78",
        92: "0.92",
      },
      boxShadow: {
        editorial: "0 26px 70px rgba(0, 0, 0, 0.08)",
      },
    },
  },
  plugins: [],
};

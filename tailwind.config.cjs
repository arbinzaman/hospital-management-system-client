/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        tahiti: {
          primary: "#00CC99",
          dark: "#0f172a",
          muted: "#64748b",
          white: "#FFFFFF",
          green: "#f0fdf9",
          red: "#ef4444",
          babyPink: "#f1f5f9",
          darkGreen: "#1a362d",
          lightGreen: "#00CC99",
          lightBlue: "#d1fae5",
          cyan: "#0d9488",
          blue: "rgba(0, 204, 153, 0.16)",
          mainBlue: "#2563eb",
          grey: "#f1f5f9",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Poppins", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(15, 23, 42, 0.06), 0 4px 16px rgba(15, 23, 42, 0.04)",
        "card-hover":
          "0 4px 12px rgba(15, 23, 42, 0.08), 0 12px 28px rgba(0, 204, 153, 0.10)",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        light: {
          ...require("daisyui/src/colors/themes")["[data-theme=light]"],
          primary: "#00CC99",
          "primary-content": "#ffffff",
          secondary: "#1a362d",
          accent: "#0d9488",
          neutral: "#1e293b",
          "base-100": "#ffffff",
          "base-200": "#f8fafc",
          "base-300": "#e2e8f0",
        },
      },
    ],
  },
};

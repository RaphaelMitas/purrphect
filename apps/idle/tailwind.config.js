const ui = require("@purrphect/ui/tailwind-preset");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}", ...ui.content],
  presets: [ui],
  theme: {
    extend: {
      colors: {
        page: "#FFF7F2",
        ink: "#3C2A30",
        faded: "#7B6069",
        level: "#B0326B",
        glow: "#FFEBA3",
        night: "#21143F",
        zoomies: "#FFD36B",
      },
      fontFamily: {
        pixel: ["Jersey10"],
      },
    },
  },
};

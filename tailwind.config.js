const token = (name) => `var(--${name})`;

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: Object.fromEntries(
        [
          "page",
          "card",
          "raised",
          "line",
          "ink",
          "soft",
          "muted",
          "accent",
          "signal",
          "negative",
        ].map((name) => [name, token(name)]),
      ),
      fontFamily: {
        sans: ["Archivo Variable", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

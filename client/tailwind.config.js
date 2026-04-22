/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-tertiary': 'var(--bg-tertiary)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        accent: "#f97316",
        'accent-soft': 'var(--accent-soft)',
        border: 'var(--border)',
        'surface-muted': 'var(--surface-muted)',
        ink: "#07111f",
        mist: "#eff6ff",
      },
      boxShadow: {
        panel: "var(--shadow-soft)",
        'shadow-card': 'var(--shadow-card)',
      },
      fontFamily: {
        heading: ["Georgia", "Cambria", "Times New Roman", "serif"],
        body: ["Trebuchet MS", "Verdana", "sans-serif"],
      },
    },
  },
  plugins: [],
};

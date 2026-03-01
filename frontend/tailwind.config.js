/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        farmGreen: "#2d6a4f",
        farmLight: "#d8f3dc",
        leafDark: "#1b4332",
        leafBright: "#52b788",
        earthBrown: "#6c584c",
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'sans-serif'],
      },
      backgroundImage: {
        'farm-pattern': "url('https://images.unsplash.com/photo-1595185906660-3af7e1fe6a9b?q=80&w=2670&auto=format&fit=crop')",
      }
    },
  },
  plugins: [],
}


module.exports = {
  content: [
    './pages/**/*.{vue,js,ts}',
    './components/**/*.{vue,js,ts}',
    './app.vue'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Voltaire', 'sans-serif'],
        voltaire: ['Voltaire', 'sans-serif'],
        gloria: ['Gloria Hallelujah', 'cursive'],
        marker: ['Permanent Marker', 'cursive'],
      },
      colors: {
        candybag: {
            orange: {
                700: "#a94a00", // primaryHover, primaryBorder
                600: "#b85400", // primary
                500: "#db6400", // secondaryBorder
                400: "#e5941f", // tertiaryBorder
                300: "#ffa62b", // tertiary
                200: "#ffb84d", // tertiaryHover
                100: "#ffe5d1", // secondaryHover
            },
            blue: {
                700: "#16697a", // textSecondary
                500: "#3b82f6", // info
            },
            neutral: {
                900: "#222222", // tertiaryText
                300: "#b6b6b6",
                200: "#e3e8f0",
                100: "#f8f1f1", // textPrimary
            },
            success: {
                700: "#15803d", // successBorder
                600: "#16a34a", // success
                500: "#22c55e", // successHover
            },
            warning: {
                700: "#d97706", // warningBorder
                600: "#f59e0b", // warning
                500: "#fbbf24", // warningHover
            },
            error: {
                700: "#b91c1c", // errorBorder
                600: "#dc2626", // error
                500: "#ef4444", // errorHover
            },
        }
      },
    },
  },
  plugins: [],
}

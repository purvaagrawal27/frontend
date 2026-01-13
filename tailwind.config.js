/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // MPCC Custom Color Scheme
        primary: '#19aaed',      // Primary Color - Navigation
        secondary: '#2c393f',    // Secondary Color - Dark Gray
        accent: '#97ddff',       // Accent Color - Light Blue
        light: '#ffffff',        // White
        'text-primary': '#ffffff',   // Primary Text (white)
        'text-link': '#18aaed',      // Link Text (blue)
        'text-dark': '#11446d',      // Dark Text (dark blue)
        
        // Legacy congress colors for backward compatibility
        congress: {
          blue: '#19aaed',
          orange: '#F97316',
        }
      },
    },
  },
  plugins: [],
}


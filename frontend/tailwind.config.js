/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Tông màu thiết kế chủ đạo
        'primary-blue': '#0284c7',
        'primary-green': '#16a34a',
        'primary-brown': '#b45309',
        'warning-yellow': '#eab308',
        'error-red': '#dc2626',
        // Background colors
        'bg-light': '#f8fafc',
        'bg-dark': '#1e293b',
        // Status colors
        'status-dat': '#16a34a',
        'status-canh-bao': '#eab308',
        'status-vi-pham': '#dc2626',
      },
      fontFamily: {
        sans: ['Be Vietnam Pro', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'custom': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

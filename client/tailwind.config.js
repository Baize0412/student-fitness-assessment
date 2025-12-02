/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e88e5',
        'primary-dark': '#1565c0',
        secondary: '#64b5f6',
        accent: '#4caf50',
        warning: '#ff9800',
        danger: '#f44336',
        light: '#e3f2fd',
        dark: '#0d47a1'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      }
    }
  },
  // 禁用 oklch 颜色空间，使用传统的 RGB
  future: {
    hoverOnlyWhenSupported: true,
  },
  experimental: {
    optimizeUniversalDefaults: true,
  },
  plugins: [],
}

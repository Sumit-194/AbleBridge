/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'able-teal': { DEFAULT: '#0d9488', light: '#5eead4', dark: '#0f766e' },
        'able-purple': { DEFAULT: '#7c3aed', light: '#a78bfa', dark: '#6d28d9' },
        'able-gold': { DEFAULT: '#f59e0b', light: '#fcd34d', dark: '#d97706' },
        'able-navy': { DEFAULT: '#0f172a', light: '#1e293b', dark: '#020617' },
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif'],
      },
      backgroundImage: {
        'able-gradient': 'linear-gradient(135deg, #0d9488 0%, #7c3aed 50%, #f59e0b 100%)',
        'able-gradient-dark': 'linear-gradient(135deg, #0f766e 0%, #6d28d9 50%, #d97706 100%)',
        'hero-gradient': 'linear-gradient(135deg, #0f172a 0%, #0d9488 40%, #7c3aed 80%, #0f172a 100%)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'gradient-shift': 'gradient-shift 8s ease infinite',
        'fade-in-up': 'fade-in-up 0.6s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(13,148,136,0.4)' },
          '50%': { boxShadow: '0 0 0 14px rgba(13,148,136,0)' },
        },
        'gradient-shift': {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
};


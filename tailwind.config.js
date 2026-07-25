/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#F1F0FF',
          100: '#E4E1FF',
          200: '#CBC5FF',
          300: '#A99EFF',
          400: '#8B7CFF',
          500: '#6C4FFF',
          600: '#5A34F0',
          700: '#4A26CC',
          800: '#3C1FA3',
          900: '#2E1B7A',
        },
        accent: {
          50: '#FFF1EC',
          100: '#FFE0D4',
          400: '#FF8B63',
          500: '#FF6B3D',
          600: '#F04E1F',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15,15,35,0.04), 0 6px 20px -6px rgba(15,15,35,0.08)',
        card: '0 2px 6px -2px rgba(15,15,35,0.06), 0 16px 32px -12px rgba(15,15,35,0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(6px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};

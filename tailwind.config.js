/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#E8F3FF',
          100: '#B9D8FF',
          200: '#8ABEFF',
          300: '#5BA3FF',
          400: '#2C89FF',
          500: '#165DFF',
          600: '#0E42D2',
          700: '#0A2BA0',
          800: '#061A6E',
          900: '#030D3C',
        },
        warning: {
          50: '#FFF7E8',
          100: '#FFE7B9',
          200: '#FFD68A',
          300: '#FFC55C',
          400: '#FFB42D',
          500: '#FF7D00',
          600: '#CC6400',
          700: '#994B00',
          800: '#663200',
          900: '#331900',
        },
        success: {
          50: '#E8FFF0',
          100: '#B9FFD1',
          200: '#8AFFB3',
          300: '#5BFF94',
          400: '#2CFF76',
          500: '#00B42A',
          600: '#009020',
          700: '#006C18',
          800: '#004810',
          900: '#002408',
        },
        danger: {
          50: '#FFE8E8',
          100: '#FFB9B9',
          200: '#FF8A8A',
          300: '#FF5C5C',
          400: '#FF2D2D',
          500: '#F53F3F',
          600: '#C42020',
          700: '#930F0F',
          800: '#620606',
          900: '#310202',
        },
        neutral: {
          50: '#F7F8FA',
          100: '#F2F3F5',
          200: '#E5E6EB',
          300: '#C9CDD4',
          400: '#86909C',
          500: '#4E5969',
          600: '#272E3B',
          700: '#1D2129',
          800: '#0F1115',
          900: '#000000',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

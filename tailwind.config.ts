import type { Config } from 'tailwindcss';

/**
 * ATREES brand palette, taken from the logo:
 *  - forest: dark green      (primary)
 *  - gunmetal: black / grey  (secondary)
 *  - silver: metallic silver (surfaces & backgrounds)
 */
const config: Config = {
  darkMode: "class",
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#EDF5F0',
          100: '#D3E7DB',
          200: '#A6CFB8',
          300: '#71B092',
          400: '#448E6C',
          500: '#256F4F',
          600: '#1A5A3F',
          700: '#134430',
          800: '#0E3324',
          900: '#0A261B',
          950: '#051710',
        },
        gunmetal: {
          50: '#F4F5F5',
          100: '#E4E6E6',
          200: '#C7CBCA',
          300: '#A2A8A6',
          400: '#7B8280',
          500: '#5C6362',
          600: '#454B4A',
          700: '#333837',
          800: '#222625',
          900: '#141716',
          950: '#0B0D0C',
        },
        silver: {
          50: '#FBFBFC',
          100: '#F4F5F6',
          200: '#E9EBED',
          300: '#DCDFE2',
          400: '#C6CBCF',
          500: '#ADB3B8',
          600: '#8E959B',
          700: '#6C7378',
          800: '#4A4F53',
          900: '#2C2F31',
        },
        gold: {
          400: '#D8B26A',
          500: '#C69B4B',
          600: '#A87F35',
        },
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Impact', 'system-ui', 'sans-serif'],
        arabic: ['var(--font-arabic)', 'Tahoma', 'sans-serif'],
      },
      letterSpacing: {
        brand: '0.22em',
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,13,12,0.04), 0 8px 24px -12px rgba(11,13,12,0.18)',
        lift: '0 18px 48px -18px rgba(11,13,12,0.35)',
        glow: '0 0 0 1px rgba(37,111,79,0.25), 0 16px 40px -16px rgba(37,111,79,0.45)',
      },
      backgroundImage: {
        'metal': 'linear-gradient(135deg,#FBFBFC 0%,#E9EBED 42%,#DCDFE2 58%,#F4F5F6 100%)',
        'forest-deep': 'linear-gradient(140deg,#0A261B 0%,#134430 45%,#0B0D0C 100%)',
        'hero-veil': 'linear-gradient(90deg,rgba(5,23,16,0.94) 0%,rgba(10,38,27,0.78) 45%,rgba(11,13,12,0.35) 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        'marquee': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 0.5s ease-out both',
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.24,0,0.38,1) infinite',
        'marquee': 'marquee 26s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;

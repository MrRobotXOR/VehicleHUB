/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette — deep navy/indigo
        brand: {
          50:  '#f0f4ff',
          100: '#e0eaff',
          200: '#c7d7fe',
          300: '#a4bafd',
          400: '#7a93fa',
          500: '#4f6af5',
          600: '#3550ea',
          700: '#2a3fd4',
          800: '#2535ab',
          900: '#243288',
          950: '#161e56',
        },
        // Accent — amber for price / highlight tags
        accent: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        // Neutral (site base)
        neutral: {
          50:  '#f8f9fa',
          100: '#f1f3f5',
          200: '#e9ecef',
          300: '#dee2e6',
          400: '#ced4da',
          500: '#adb5bd',
          600: '#868e96',
          700: '#495057',
          800: '#343a40',
          900: '#212529',
          950: '#0d0f10',
        },
        // Status colours
        success: '#16a34a',
        warning: '#d97706',
        danger:  '#dc2626',
        info:    '#0284c7',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        'card':       '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        'card-hover': '0 8px 24px 0 rgb(0 0 0 / 0.12), 0 2px 8px -2px rgb(0 0 0 / 0.08)',
        'nav':        '0 1px 0 0 rgb(0 0 0 / 0.08)',
        'hero':       '0 25px 60px -12px rgb(0 0 0 / 0.5)',
      },
      borderRadius: {
        DEFAULT: '0.375rem',
      },
      aspectRatio: {
        'vehicle': '16 / 10',
        'card-img': '3 / 2',
      },
      backgroundImage: {
        'hero-pattern':
          "linear-gradient(to right, rgba(13,15,16,0.92) 0%, rgba(13,15,16,0.72) 55%, rgba(13,15,16,0.1) 100%)",
      },
    },
  },
  plugins: [],
};

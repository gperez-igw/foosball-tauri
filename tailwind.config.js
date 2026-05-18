/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary — Field Teal (Hue 174°) from designer/system.md
        teal: {
          50:  '#edfaf8',
          100: '#cff4ed',
          200: '#9de9da',
          300: '#5dd6c4',
          400: '#27bfaa',
          500: '#179e8a',
          600: '#0e8472',
          700: '#08675a',
          800: '#064e44',
          900: '#033530',
        },
        // Accent — Stadium Amber (Hue 47°)
        amber: {
          400: '#f5a623',
          500: '#d4880a',
          600: '#ad6c04',
        },
        // Neutral — Felt Shadow (tinted teal 174°)
        neutral: {
          50:  '#f3faf9',
          100: '#e4f2f0',
          200: '#cce3e0',
          300: '#9fc4c0',
          400: '#6a9b97',
          500: '#446b68',
          600: '#2f4f4c',
          700: '#223c39',
          800: '#172b29',
          900: '#0d1c1a',
        },
        // Semantic
        success: {
          100: '#d4f5e0',
          500: '#2da44e',
        },
        error: {
          100: '#fde8e5',
          500: '#d73a2a',
        },
        warning: {
          100: '#fef3d0',
          500: '#e0a000',
        },
        info: {
          100: '#ddeafc',
          500: '#3b7dd8',
        },
      },
      fontFamily: {
        heading: ['Sora', 'sans-serif'],
        body: ['Nunito Sans', 'sans-serif'],
        sans: ['Nunito Sans', 'sans-serif'],
      },
      fontSize: {
        'fine': ['10px', { lineHeight: '1.4', letterSpacing: '0.04em' }],
      },
      borderRadius: {
        DEFAULT: '4px',
        sm: '4px',
        md: '6px',
        lg: '8px',
        xl: '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(13,28,26,0.08)',
        DEFAULT: '0 2px 8px rgba(13,28,26,0.12)',
        lg: '0 8px 24px rgba(13,28,26,0.16)',
        card: '0 1px 3px 0 rgba(0,0,0,0.07), 0 1px 2px -1px rgba(0,0,0,0.07)',
        'card-hover': '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
        dialog: '0 20px 25px -5px rgba(0,0,0,0.15), 0 8px 10px -6px rgba(0,0,0,0.1)',
      },
      minHeight: {
        tap: '48px',
        '12': '48px',
      },
      minWidth: {
        tap: '48px',
        '12': '48px',
      },
      transitionDuration: {
        '150': '150ms',
        '200': '200ms',
        '280': '280ms',
        '300': '300ms',
        '500': '500ms',
      },
      keyframes: {
        entry: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        entry: 'entry 280ms ease-out forwards',
      },
    },
  },
  plugins: [],
}

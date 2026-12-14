import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Valores usados no projeto que não existem na escala padrão do Tailwind 3.4
      spacing: {
        4.5: '1.125rem',
        5.5: '1.375rem',
        6.5: '1.625rem',
        13: '3.25rem',
        68: '17rem',
      },
      // Sombras sutis (nomes do Tailwind v4 usados no código)
      boxShadow: {
        '2xs': '0 1px 0 0 rgb(0 0 0 / 0.05)',
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Tokens semânticos das telas de detalhe (valores em index.css; alto contraste troca as variáveis)
        dt: {
          bg: 'var(--dt-bg)',
          surface: 'var(--dt-surface)',
          'surface-2': 'var(--dt-surface-2)',
          border: 'var(--dt-border)',
          text: 'var(--dt-text)',
          muted: 'var(--dt-muted)',
        },
        primary: {
          50: '#eef7ff',
          100: '#d9ecff',
          200: '#bcdfff',
          300: '#8ecbff',
          400: '#59abff',
          500: '#338cff',
          600: '#1c6ef5',
          700: '#1557e1',
          800: '#1847b6',
          900: '#193f8f',
        },
        secondary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        accent: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
        warning: {
          50: '#fff7ed',
          100: '#ffedd5',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
        },
        error: {
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-in-out',
        fadeIn: 'fadeIn 0.4s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'pulse-slow': 'pulse 2s ease-in-out infinite',
        'splash-out': 'splashOut 0.6s ease-in forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        splashOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0', transform: 'scale(1.05)' },
        },
      },
    },
  },
  plugins: [
    // .scrollbar-none: esconde a barra de rolagem mantendo a rolagem funcional
    // .pb-safe: respeita a área segura (notch / barra de gestos) do iOS/Android
    plugin(({ addUtilities, addVariant }) => {
      // hc: → aplica dentro de um container com data-contrast="high" (modo alto contraste)
      addVariant('hc', '[data-contrast="high"] &');

      addUtilities({
        '.scrollbar-none': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        },
        '.pb-safe': { paddingBottom: 'env(safe-area-inset-bottom)' },
      });
    }),
  ],
};

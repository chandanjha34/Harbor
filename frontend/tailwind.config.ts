import type { Config } from 'tailwindcss';

export default {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0f0f1e',
        surface: '#1a1a2e',
        'surface-light': '#2d2d44',
        primary: '#00d9ff',
        'primary-dark': '#00a8cc',
        accent: '#ff006e',
        'accent-light': '#ff4d94',
        success: '#00d97e',
        warning: '#ffa500',
        error: '#ff3860',
        text: '#ffffff',
        'text-secondary': '#b0b0c0',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-primary': 'linear-gradient(135deg, #00d9ff, #00a8cc)',
        'gradient-accent': 'linear-gradient(135deg, #ff006e, #ff4d94)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
} satisfies Config;

import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}', './app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:      '#0C0C0E',
        surface: { 1: '#141418', 2: '#1A1A1F', 3: '#242429' },
        border:  '#2E2E36',
        text: {
          primary:   '#F5F0E8',
          secondary: '#A09A8E',
          muted:     '#5C5750',
          inverse:   '#0C0C0E',
        },
        gold: {
          DEFAULT: '#C9A84C',
          light:   '#E8C96E',
          dark:    '#A0812A',
          200:     '#E8C96E',
          300:     '#D4A843',
          400:     '#C9A84C',
          600:     '#A0812A',
          700:     '#7A6020',
        },
        success: '#4A7C59',
        warning: '#C9843C',
        error:   '#8B3A3A',
      },
      fontFamily: {
        display: ["'Playfair Display'", 'Georgia', 'serif'],
        body:    ["'Inter'", 'system-ui', 'sans-serif'],
        mono:    ["'JetBrains Mono'", 'monospace'],
        amiri:   ["'Amiri'", 'serif'],
      },
      spacing: {
        '18': '72px', '22': '88px',
      },
    },
  },
  plugins: [],
} satisfies Config

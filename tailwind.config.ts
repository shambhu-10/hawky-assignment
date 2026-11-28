import type { Config } from 'tailwindcss';

// Palette: cool neutral UI with near-black primary. Colour is reserved for meaning:
// loss (vermilion), gain (green), selection (blue). Nothing else is tinted.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F5F7',
        surface: '#FFFFFF',
        ink: '#0F1319',
        'ink-2': '#4A5360',
        'ink-3': '#8A929D',
        line: '#E3E6EA',
        soft: '#EEF0F3',
        accent: '#2F5BEA',
        loss: '#D4401B',
        'loss-bg': '#FCEDE8',
        gain: '#1E8A5E',
        'gain-bg': '#E5F3EC',
        warn: '#A9680A',
        'warn-bg': '#FBF0DC',
        meta: '#C3C9D1',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 rgba(15,19,25,0.03)',
        pop: '0 12px 32px -8px rgba(15,19,25,0.18), 0 0 0 1px rgba(15,19,25,0.06)',
      },
    },
  },
  plugins: [],
};
export default config;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#061024',
          900: '#0B1D3A',
          800: '#132A52',
          700: '#1C3B70',
          600: '#274E91'
        },
        electric: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706'
        },
        charcoal: {
          900: '#111827',
          800: '#1E293B',
          700: '#334155',
          600: '#475569'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      boxShadow: {
        card: '0 1px 3px rgba(11, 29, 58, 0.06), 0 1px 2px rgba(11, 29, 58, 0.04)',
        elevated: '0 12px 32px -8px rgba(11, 29, 58, 0.12), 0 4px 12px -4px rgba(11, 29, 58, 0.06)'
      }
    }
  },
  plugins: []
};

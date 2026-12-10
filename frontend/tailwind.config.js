/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Neo-brutalist palette
        ink: '#000000',
        paper: '#F0F0EC',
        brut: {
          yellow: '#FFE14D',
          mint: '#7CF29C',
          pink: '#FF8FB8',
          sky: '#8FB8FF',
          lilac: '#C8B6FF',
        },
        // Legacy "atlas" names, remapped to the new theme
        atlas: {
          bg: '#F0F0EC',
          surface: '#FFFFFF',
          card: '#FFFFFF',
          border: '#000000',
          muted: '#E4E4DE',
          accent: '#000000',
          accentDim: '#FFE14D',
          green: '#0A7D3B',
          red: '#C4123F',
          amber: '#8A5A00',
          text: '#000000',
          sub: '#3D3D3D',
        },
      },
      borderWidth: {
        3: '3px',
      },
      boxShadow: {
        'brut-sm': '3px 3px 0 0 #000',
        brut: '6px 6px 0 0 #000',
        'brut-lg': '8px 8px 0 0 #000',
        'brut-none': '0 0 0 0 #000',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}

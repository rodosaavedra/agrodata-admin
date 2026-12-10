/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        ink: { DEFAULT: '#17261F', soft: '#233A30' },
        paper: '#F5F6F3',
        line: '#DCE1DA',
        mute: '#5E6B63',
        field: { DEFAULT: '#2E6B4D', dark: '#25573E', tint: '#E4EFE8' },
        wheat: '#D4A03A',
        danger: { DEFAULT: '#B3402D', tint: '#F8E7E3' },
      },
    },
  },
  plugins: [],
};

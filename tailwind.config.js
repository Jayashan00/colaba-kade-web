/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
module.exports = {
  content: ['./src/**/*.{js,jsx,mjs}'],
  theme: {
    extend: {
      colors: {
        ink: v('ink'), paper: v('paper'), tag: v('tag'), 'tag-ink': v('tag-ink'), ribbon: v('ribbon'), 'ribbon-ink': v('ribbon-ink'),
        chalk: '#F5F5F5', line: '#E5E5E5', mute: '#6B6B6B', live: '#0B8F63', alert: '#D12A1E',
      },
      fontFamily: {
        sans: ['Poppins', '"Noto Sans Sinhala Variable"', 'system-ui', 'sans-serif'],
        display: ['Poppins', '"Noto Sans Sinhala Variable"', 'system-ui', 'sans-serif'],
        si: ['"Noto Sans Sinhala Variable"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { wrap: '1360px' },
      boxShadow: { card: '0 10px 30px -12px rgb(0 0 0 / .25)', pop: '0 24px 60px -18px rgb(0 0 0 / .4)' },
      keyframes: {
        swing: { '0%,100%': { transform: 'rotate(-4deg)' }, '50%': { transform: 'rotate(4deg)' } },
        sway: { '0%,100%': { transform: 'rotate(-5deg)' }, '50%': { transform: 'rotate(5deg)' } },
        pulseDot: { '0%': { boxShadow: '0 0 0 0 rgb(11 143 99 / .55)' }, '100%': { boxShadow: '0 0 0 9px rgb(11 143 99 / 0)' } },
        ring: { '0%,100%': { transform: 'rotate(0)' }, '20%': { transform: 'rotate(-16deg)' }, '40%': { transform: 'rotate(14deg)' }, '60%': { transform: 'rotate(-9deg)' }, '80%': { transform: 'rotate(6deg)' } },
        bob: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: { swing: 'swing 2.8s ease-in-out infinite', sway: 'sway 4s ease-in-out infinite', 'pulse-dot': 'pulseDot 1.6s ease-out infinite', ring: 'ring 1s ease-in-out infinite', bob: 'bob 2.4s ease-in-out infinite' },
    },
  },
  plugins: [],
};

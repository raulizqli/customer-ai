/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('@customer-ai/config/tailwind/preset')],
  content: ['./src/**/*.{ts,tsx}', '../../packages/ui/src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};

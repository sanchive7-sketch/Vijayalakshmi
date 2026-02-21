import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#030213',
        muted: { DEFAULT: '#ececf0', foreground: '#717182' },
        accent: '#e9ebef',
        input: { bg: '#f3f3f5' },
      },
      borderRadius: { card: '1.5rem', input: '1rem' },
    },
  },
  plugins: [],
};
export default config;

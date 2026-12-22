import type { Config } from "tailwindcss";

// Colours and the font are CSS variables defined per theme in src/app/globals.css.
const mono = ['var(--font-mono)', 'ui-monospace', 'monospace'];

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: mono,
        mono,
      },
      colors: {
        paper: 'var(--bg)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        rule: 'var(--rule)',
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;

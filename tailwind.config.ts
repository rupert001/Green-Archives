import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dlsu: {
          green: "#006747",
          dark: "#004731",
          light: "#E8F5E9",
          accent: "#2E7D32",
        },
      },
    },
  },
  plugins: [],
};
export default config;

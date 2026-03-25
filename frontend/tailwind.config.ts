import type { Config } from "tailwindcss";

const config: Config = {
  corePlugins: {
    // Disable preflight so Tailwind doesn't conflict with MUI's baseline styles
    preflight: false,
  },
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/pagesContent/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  important: "#__next",
  theme: {
    extend: {},
  },
  plugins: [],
};
export default config;

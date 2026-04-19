import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          400: "hsl(262, 83, 60 / 0.4)",
          500: "hsl(262, 83, 60 / 0.5)",
          600: "hsl(262, 83, 60 / 0.6)",
          800: "hsl(262, 83, 60 / 0.8)",
        },
      },
    },
  },
  plugins: [],
};

export default config;

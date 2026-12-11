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
        ivory: "#FEFAE0",
        sage: "#E9EDC9",
        olive: "#CCD5AE",
        sand: "#FAEDCD",
        bronze: "#D4A373",
        "bronze-dark": "#9C6B3B",
        espresso: "#1F241B",
        "espresso-soft": "#3A4234",
        obsidian: "#FEFAE0",
        void: "#E9EDC9",
        charcoal: "#FAEDCD",
        crimson: "#D4A373",
        scarlet: "#9C6B3B",
        cream: "#FEFAE0",
        volt: "#D4A373",
      },
      fontFamily: {
        display: ["var(--font-anton)", "sans-serif"],
        condensed: ["var(--font-bebas)", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        marquee: "marquee 26s linear infinite",
        "float-slow": "floatSlow 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

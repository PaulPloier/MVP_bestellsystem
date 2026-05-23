import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: "#1f2937",
          clay: "#8f3d28",
          saffron: "#f59e0b",
          cream: "#fff7ed",
          mist: "#f6f1ea"
        }
      },
      boxShadow: {
        soft: "0 20px 60px rgba(140, 69, 36, 0.16)"
      },
      backgroundImage: {
        grid: "radial-gradient(circle at 1px 1px, rgba(143, 61, 40, 0.12) 1px, transparent 0)"
      }
    }
  },
  plugins: []
};

export default config;

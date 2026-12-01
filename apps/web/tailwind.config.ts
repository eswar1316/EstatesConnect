import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
    },
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        navy: {
          DEFAULT: "#142B4A",
          secondary: "#1E3A5F",
          50: "#F0F4F9",
          100: "#DCE5F0",
          900: "#142B4A",
        },
        gold: {
          DEFAULT: "#C49A55",
          soft: "#FBF6EC",
          dark: "#A67F3E",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        success: {
          DEFAULT: "#16A34A",
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#DC2626",
          foreground: "#FFFFFF",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "1rem",
      },
      boxShadow: {
        "ec-xs": "0 1px 2px 0 rgba(20, 43, 74, 0.05)",
        "ec-sm":
          "0 2px 6px -1px rgba(20, 43, 74, 0.06), 0 1px 3px -1px rgba(20, 43, 74, 0.04)",
        "ec-md":
          "0 8px 20px -4px rgba(20, 43, 74, 0.08), 0 3px 8px -2px rgba(20, 43, 74, 0.04)",
        "ec-lg":
          "0 18px 40px -8px rgba(20, 43, 74, 0.12), 0 6px 16px -4px rgba(20, 43, 74, 0.06)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;

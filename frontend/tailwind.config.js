/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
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
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        mango: {
          DEFAULT: "hsl(var(--mango) / <alpha-value>)",
          soft: "hsl(var(--mango-soft) / <alpha-value>)",
          ink: "hsl(var(--mango-ink) / <alpha-value>)",
          deep: "hsl(var(--mango-deep) / <alpha-value>)",
        },
        cala: {
          DEFAULT: "hsl(var(--cala) / <alpha-value>)",
          soft: "hsl(var(--cala-soft) / <alpha-value>)",
          ink: "hsl(var(--cala-ink) / <alpha-value>)",
        },
        melon: {
          DEFAULT: "hsl(var(--melon) / <alpha-value>)",
          soft: "hsl(var(--melon-soft) / <alpha-value>)",
          ink: "hsl(var(--melon-ink) / <alpha-value>)",
        },
        rail: {
          DEFAULT: "hsl(var(--rail) / <alpha-value>)",
          raised: "hsl(var(--rail-raised) / <alpha-value>)",
          foreground: "hsl(var(--rail-foreground) / <alpha-value>)",
          muted: "hsl(var(--rail-muted) / <alpha-value>)",
        },
      },
      borderRadius: {
        pack: "1.375rem",
        "3xl": "1.75rem",
        "2xl": "1.375rem",
        xl: "1.125rem",
        lg: "0.875rem",
        md: "0.625rem",
        sm: "0.5rem",
      },
      borderWidth: {
        1.5: "1.5px",
      },
      ringWidth: {
        1.5: "1.5px",
      },
      transitionTimingFunction: {
        pop: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

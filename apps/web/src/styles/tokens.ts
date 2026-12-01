/**
 * EstatesConnect Design Tokens
 * Single source of truth for brand colors, typography, spacing, borders,
 * shadows, breakpoints, and component dimensions.
 */

export const colors = {
  brand: {
    primaryNavy: "#142B4A",
    secondaryNavy: "#1E3A5F",
    accentGold: "#C49A55",
    accentGoldSoft: "#FBF6EC",
  },
  neutral: {
    background: "#F8FAFC",
    surface: "#FFFFFF",
    surfaceMuted: "#F1F5F9",
    border: "#E2E8F0",
    borderStrong: "#CBD5E1",
    text: "#172033",
    secondaryText: "#64748B",
    mutedText: "#94A3B8",
  },
  semantic: {
    success: "#16A34A",
    successSoft: "#DCFCE7",
    error: "#DC2626",
    errorSoft: "#FEE2E2",
    warning: "#D97706",
    warningSoft: "#FEF3C7",
  },
} as const;

export const typography = {
  fontFamily: {
    sans: "'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif",
    display: "'Manrope', 'Inter', ui-sans-serif, system-ui, sans-serif",
  },
  scale: {
    display: { size: "2.5rem", lineHeight: "1.15", tracking: "-0.025em", weight: 700 },
    h1: { size: "2rem", lineHeight: "1.2", tracking: "-0.02em", weight: 700 },
    h2: { size: "1.5rem", lineHeight: "1.25", tracking: "-0.015em", weight: 700 },
    h3: { size: "1.125rem", lineHeight: "1.35", tracking: "-0.01em", weight: 600 },
    bodyLg: { size: "1.0625rem", lineHeight: "1.6", tracking: "0", weight: 400 },
    body: { size: "0.9375rem", lineHeight: "1.55", tracking: "0", weight: 400 },
    bodySm: { size: "0.8125rem", lineHeight: "1.45", tracking: "0", weight: 400 },
    caption: { size: "0.75rem", lineHeight: "1.35", tracking: "0.02em", weight: 500 },
  },
} as const;

export const spacing = {
  xs: "0.25rem", // 4px
  sm: "0.5rem", // 8px
  md: "1rem", // 16px
  lg: "1.5rem", // 24px
  xl: "2rem", // 32px
  "2xl": "3rem", // 48px
  "3xl": "4rem", // 64px
} as const;

export const borders = {
  width: {
    hairline: "1px",
    focus: "2px",
  },
  radius: {
    sm: "0.375rem", // 6px
    md: "0.5rem", // 8px
    lg: "0.75rem", // 12px
    xl: "1rem", // 16px
    pill: "9999px",
  },
} as const;

export const shadows = {
  xs: "0 1px 2px 0 rgba(20, 43, 74, 0.05)",
  sm: "0 2px 6px -1px rgba(20, 43, 74, 0.06), 0 1px 3px -1px rgba(20, 43, 74, 0.04)",
  md: "0 8px 20px -4px rgba(20, 43, 74, 0.08), 0 3px 8px -2px rgba(20, 43, 74, 0.04)",
  lg: "0 18px 40px -8px rgba(20, 43, 74, 0.12), 0 6px 16px -4px rgba(20, 43, 74, 0.06)",
  goldGlow: "0 0 0 3px rgba(196, 154, 85, 0.22)",
} as const;

export const breakpoints = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1440px",
} as const;

export const componentDimensions = {
  navbarHeight: "4.5rem", // 72px
  sidebarWidth: "16.25rem", // 260px
  sidebarCollapsedWidth: "4.75rem", // 76px
  containerMaxWidth: "80rem", // 1280px
  inputHeight: "2.625rem", // 42px
  buttonHeightSm: "2.125rem", // 34px
  buttonHeightMd: "2.625rem", // 42px
  buttonHeightLg: "3rem", // 48px
  propertyCardAspect: "16 / 10",
} as const;

export const designTokens = {
  colors,
  typography,
  spacing,
  borders,
  shadows,
  breakpoints,
  componentDimensions,
} as const;

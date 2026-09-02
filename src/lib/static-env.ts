export const STATIC_ENV = {
  isProduction: process.env.NODE_ENV === "production",
} as const;

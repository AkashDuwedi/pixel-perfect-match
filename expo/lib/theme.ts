import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f6f5f1",
    foreground: "#16163a",
    card: "#ffffff",
    cardForeground: "#16163a",
    primary: "#3730a3",
    primaryForeground: "#ffffff",
    secondary: "#eceaf5",
    secondaryForeground: "#16163a",
    muted: "#eceae4",
    mutedForeground: "#5b5a6b",
    accent: "#f59e0b",
    accentForeground: "#16163a",
    destructive: "#b91c1c",
    destructiveForeground: "#ffffff",
    border: "#e3e1da",
    input: "#eceae4",
  },
  dark: {
    background: "#0d0d1f",
    foreground: "#f3f2fa",
    card: "#1a1a33",
    cardForeground: "#f3f2fa",
    primary: "#a5b4fc",
    primaryForeground: "#0d0d1f",
    secondary: "#26264a",
    secondaryForeground: "#f3f2fa",
    muted: "#26264a",
    mutedForeground: "#a3a2b8",
    accent: "#fbbf24",
    accentForeground: "#0d0d1f",
    destructive: "#f87171",
    destructiveForeground: "#0d0d1f",
    border: "#2e2e52",
    input: "#26264a",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = { [K in keyof (typeof palette)["light"]]: string };

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

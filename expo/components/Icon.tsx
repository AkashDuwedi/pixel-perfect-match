import { type AndroidSymbol, type SFSymbol, SymbolView } from "expo-symbols";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

interface IconProps {
  sf: SFSymbol;
  /** The Material Symbol for Android and Quick view, when the shared table has no match for `sf`. */
  md?: AndroidSymbol;
  size?: number;
  tone?: "foreground" | "muted" | "primary" | "onPrimary" | "accent" | "destructive";
}

export function Icon({ sf, md, size = 22, tone = "foreground" }: IconProps) {
  const colors = useThemeColors();
  const color = {
    foreground: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
    onPrimary: colors.primaryForeground,
    accent: colors.accent,
    destructive: colors.destructive,
  }[tone];
  return <SymbolView {...symbolProps(sf, md ? { android: md } : {})} size={size} tintColor={color} />;
}

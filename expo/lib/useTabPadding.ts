import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { space } from "@/lib/theme";

/** Content padding for a tab screen's scroll view: iOS insets it natively, Android and Quick view need the top inset. */
export function useTabPadding() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
    paddingBottom: clearance + space.group,
    paddingHorizontal: space.margin,
    gap: space.group,
  };
}

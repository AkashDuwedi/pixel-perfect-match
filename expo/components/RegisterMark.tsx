import { View } from "react-native";

import { Icon } from "@/components/Icon";
import { cn } from "@/lib/utils";

/** Vedaalay's mark: a row of register cells, ticked in saffron up to `ticked`. */
export function RegisterMark({ cells = 6, ticked = 1, size = 28 }: { cells?: number; ticked?: number; size?: number }) {
  return (
    <View className="flex-row gap-inline" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: cells }, (_, index) => (
        <View
          key={index}
          style={{ width: size, height: size }}
          className={cn(
            "items-center justify-center rounded-[8px]",
            index < ticked ? "bg-accent" : "border-hairline border-border bg-card",
          )}
        >
          {index < ticked ? <Icon sf="checkmark" md="check" size={size * 0.6} tone="foreground" /> : null}
        </View>
      ))}
    </View>
  );
}

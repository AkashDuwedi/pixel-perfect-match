import { Pressable } from "react-native";

import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/utils";

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        "min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-inset",
        selected ? "bg-primary" : "bg-card active:bg-secondary",
      )}
    >
      <Text className={cn("text-sm font-semibold", selected ? "text-primary-foreground" : "text-foreground")}>
        {label}
      </Text>
    </Pressable>
  );
}

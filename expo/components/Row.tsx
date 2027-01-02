import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/utils";

/** One record in a list: a title, a line of detail and something on the right. */
export function Row({ title, detail, right }: { title: string; detail?: string | null; right?: ReactNode }) {
  return (
    <View className="min-h-[64px] flex-row items-center gap-item rounded-card bg-card px-inset py-item">
      <View className="flex-1 gap-inline">
        <Text className="font-semibold">{title}</Text>
        {detail ? <Text variant="caption">{detail}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Tag({ label, tone = "muted" }: { label: string; tone?: "muted" | "good" | "warn" }) {
  return (
    <View
      className={cn(
        "rounded-full px-stack py-inline",
        tone === "good" && "bg-primary/15",
        tone === "warn" && "bg-accent/25",
        tone === "muted" && "bg-muted",
      )}
    >
      <Text className={cn("text-xs font-semibold capitalize", tone === "good" ? "text-primary" : "text-foreground")}>
        {label}
      </Text>
    </View>
  );
}

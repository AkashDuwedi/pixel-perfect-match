import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

/** Placeholder rows in the shape of a list while it loads. */
export function SkeletonRows({ rows = 6 }: { rows?: number }) {
  return (
    <View className="gap-item" accessibilityLabel="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} className="min-h-[64px] justify-center gap-stack rounded-card bg-card px-inset py-item">
          <View className="h-[14px] w-3/5 rounded-full bg-muted" />
          <View className="h-[12px] w-2/5 rounded-full bg-muted" />
        </View>
      ))}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="items-start gap-item rounded-card bg-card p-inset">
      <Text>{message}</Text>
      <Button variant="tinted" onPress={onRetry}>
        Try again
      </Button>
    </View>
  );
}

export function EmptyState({ message, action, onAction }: { message: string; action?: string; onAction?: () => void }) {
  return (
    <View className="items-start gap-item rounded-card bg-card p-inset">
      <Text className="text-muted-foreground">{message}</Text>
      {action && onAction ? (
        <Button variant="tinted" onPress={onAction}>
          {action}
        </Button>
      ) : null}
    </View>
  );
}

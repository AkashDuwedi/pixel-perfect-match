import { Redirect, router } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/Icon";
import { Text } from "@/components/ui/Text";
import { useAppSession } from "@/lib/session";

interface StackScreenProps {
  title: string;
  subtitle?: string;
  /** Fixed under the title: a search field or filter chips. */
  accessory?: ReactNode;
  children: ReactNode;
}

/** A signed-in screen pushed from a tab: a back button, a title and the screen's own scrolling content. */
export function StackScreen({ title, subtitle, accessory, children }: StackScreenProps) {
  const { status } = useAppSession();
  const insets = useSafeAreaInsets();
  if (status !== "ready") return <Redirect href="/" />;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <View style={{ paddingTop: insets.top }} className="gap-stack px-margin pb-item">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            className="-ml-2 min-h-[44px] min-w-[44px] items-start justify-center rounded-control px-2 active:bg-secondary"
            style={{ alignSelf: "flex-start" }}
          >
            <Icon sf="chevron.left" md="chevron_left" size={24} tone="primary" />
          </Pressable>
          <Text variant="title">{title}</Text>
          {subtitle ? <Text variant="caption">{subtitle}</Text> : null}
          {accessory}
        </View>
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}

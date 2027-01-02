import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/components/Icon";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { roleLabel, workFor } from "@/lib/roles";
import { useAppSession } from "@/lib/session";
import { useTabPadding } from "@/lib/useTabPadding";

export default function WorkScreen() {
  const { me } = useAppSession();
  const padding = useTabPadding();
  if (!me) return null;
  const work = workFor(me.role);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={padding}>
      <View style={readable} className="gap-group">
        <View className="gap-inline">
          <Text className="text-3xl font-bold text-foreground">Work</Text>
          <Text className="text-muted-foreground">
            What a {roleLabel(me.role).toLowerCase()} can open{me.school ? ` at ${me.school.name}` : ""}.
          </Text>
        </View>
        <View className="gap-item">
          {work.map((item) => (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() => router.push(item.href)}
              className="min-h-[72px] flex-row items-center gap-item rounded-card bg-card px-inset py-item active:bg-secondary"
            >
              <View className="h-[44px] w-[44px] items-center justify-center rounded-control bg-primary/15">
                <Icon sf={item.sf} md={item.md} tone="primary" />
              </View>
              <View className="flex-1 gap-inline">
                <Text className="font-semibold">{item.title}</Text>
                <Text variant="caption">{item.detail}</Text>
              </View>
              <Icon sf="chevron.right" md="chevron_right" size={18} tone="muted" />
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

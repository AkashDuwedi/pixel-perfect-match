import { useState } from "react";
import { ScrollView, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { roleLabel } from "@/lib/roles";
import { useAppSession } from "@/lib/session";
import { useTabPadding } from "@/lib/useTabPadding";

function Line({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <View className="min-h-[44px] flex-row items-center gap-item border-b-hairline border-border py-stack">
      <Text variant="caption" className="w-[110px]">
        {label}
      </Text>
      <Text className="flex-1">{value}</Text>
    </View>
  );
}

export default function AccountScreen() {
  const { me, signOut } = useAppSession();
  const padding = useTabPadding();
  const [leaving, setLeaving] = useState(false);
  if (!me) return null;

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={padding}>
      <View style={readable} className="gap-group">
        <View className="gap-inline">
          <Text className="text-3xl font-bold text-foreground">{me.name}</Text>
          <Text className="text-muted-foreground">{roleLabel(me.role)}</Text>
        </View>

        <View className="gap-item">
          <Text variant="subtitle">Your login</Text>
          <Card className="px-inset py-stack">
            <Line label="Email" value={me.email} />
            <Line label="Phone" value={me.phone} />
            <Line label="Role" value={roleLabel(me.role)} />
          </Card>
        </View>

        {me.school ? (
          <View className="gap-item">
            <Text variant="subtitle">Your school</Text>
            <Card className="px-inset py-stack">
              <Line label="Name" value={me.school.name} />
              <Line label="School code" value={me.school.code} />
              <Line label="City" value={me.school.city} />
              <Line label="Board" value={me.school.board} />
              <Line label="Academic year" value={me.school.academicYear} />
            </Card>
          </View>
        ) : null}

        <Button
          variant="tinted"
          disabled={leaving}
          onPress={() => {
            setLeaving(true);
            void signOut();
          }}
        >
          {leaving ? "Signing out…" : "Sign out"}
        </Button>
      </View>
    </ScrollView>
  );
}

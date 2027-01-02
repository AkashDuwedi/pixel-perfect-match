import { Redirect } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";

import { useAppSession } from "@/lib/session";
import { accent, accentTint, tabs } from "@/lib/tabs";

export default function TabsLayout() {
  const { status } = useAppSession();
  if (status !== "ready") return <Redirect href="/" />;
  return (
    <NativeTabs tintColor={accent} indicatorColor={accentTint} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}

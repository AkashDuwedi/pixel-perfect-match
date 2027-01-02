import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/Chip";
import { Row, Tag } from "@/components/Row";
import { SectionPicker } from "@/components/SectionPicker";
import { StackScreen } from "@/components/StackScreen";
import { EmptyState, ErrorState, SkeletonRows } from "@/components/States";
import { getTimetable, listSections } from "@/lib/api.gen";
import { timeRange, todayWeekday, weekdayNames } from "@/lib/format";
import { readable } from "@/lib/layout";
import { isFamilyRole } from "@/lib/roles";
import { useAppSession } from "@/lib/session";
import { space } from "@/lib/theme";
import { useLoad } from "@/lib/useLoad";

export default function TimetableScreen() {
  const { me } = useAppSession();
  const insets = useSafeAreaInsets();
  const role = me?.role ?? "";
  const family = isFamilyRole(role);
  const ownPeriods = role === "teacher";
  const [weekday, setWeekday] = useState(Math.min(todayWeekday(), 6));
  const [sectionId, setSectionId] = useState<string | null>(null);

  const sections = useLoad(() => listSections(), me && !family ? "sections" : null);
  const options = sections.data?.sections ?? [];
  const firstSection = options[0]?.id ?? null;
  useEffect(() => {
    if (!ownPeriods && !family && sectionId === null && firstSection) setSectionId(firstSection);
  }, [ownPeriods, family, sectionId, firstSection]);

  const needsSection = !family && !ownPeriods;
  const ready = Boolean(me) && (!needsSection || sectionId !== null);
  const periods = useLoad(
    () => getTimetable({ weekday, ...(sectionId ? { sectionId } : {}) }),
    ready ? `${weekday}:${sectionId ?? "own"}` : null,
  );
  const waitingForSections = needsSection && sections.loading;
  const noSections = needsSection && !sections.loading && !sections.failed && options.length === 0;

  return (
    <StackScreen
      title="Timetable"
      accessory={
        <View className="gap-stack">
          <View className="flex-row flex-wrap gap-stack">
            {weekdayNames.map((name, index) => (
              <Chip key={name} label={name} selected={weekday === index + 1} onPress={() => setWeekday(index + 1)} />
            ))}
          </View>
          {!family && options.length ? (
            <SectionPicker
              sections={options}
              selected={sectionId}
              onSelect={setSectionId}
              {...(ownPeriods ? { first: "My periods" } : {})}
            />
          ) : null}
        </View>
      }
    >
      <FlatList
        data={periods.data?.periods ?? []}
        keyExtractor={(slot) => slot.id}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={{
          paddingHorizontal: space.margin,
          paddingTop: space.stack,
          paddingBottom: insets.bottom + space.group,
        }}
        renderItem={({ item }) => (
          <View style={readable}>
            <Row
              title={item.subject}
              detail={[
                family || sectionId ? item.teacher : item.section,
                family && me?.role === "parent" ? item.section : null,
                item.room ? `Room ${item.room}` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              right={<Tag label={timeRange(item.startTime, item.endTime) ?? `Period ${item.period}`} />}
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={readable}>
            {waitingForSections || periods.loading ? (
              <SkeletonRows />
            ) : sections.failed ? (
              <ErrorState message="Couldn't load class sections." onRetry={sections.reload} />
            ) : periods.failed ? (
              <ErrorState message="Couldn't load the timetable." onRetry={periods.reload} />
            ) : noSections ? (
              <EmptyState message="No class sections have been added to this school yet." />
            ) : (
              <EmptyState message={`No periods on ${weekdayNames[weekday - 1]}.`} />
            )}
          </View>
        }
      />
    </StackScreen>
  );
}

function Separator() {
  return <View style={{ height: space.stack }} />;
}

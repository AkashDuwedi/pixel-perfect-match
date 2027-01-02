import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SectionPicker } from "@/components/SectionPicker";
import { StackScreen } from "@/components/StackScreen";
import { EmptyState, ErrorState, SkeletonRows } from "@/components/States";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { ApiError, getSectionAttendance, listSections, saveSectionAttendance } from "@/lib/api.gen";
import { shortDate, todayDate } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useAppSession } from "@/lib/session";
import { space } from "@/lib/theme";
import { useLoad } from "@/lib/useLoad";
import { cn } from "@/lib/utils";

type Mark = "present" | "absent";

function MarkButton({ label, on, tone, onPress }: { label: string; on: boolean; tone: Mark; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      className={cn(
        "min-h-[44px] min-w-[76px] items-center justify-center rounded-control px-item",
        on ? (tone === "present" ? "bg-primary" : "bg-destructive") : "bg-muted active:bg-secondary",
      )}
    >
      <Text
        className={cn(
          "text-sm font-semibold",
          on ? (tone === "present" ? "text-primary-foreground" : "text-destructive-foreground") : "text-foreground",
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function AttendanceScreen() {
  const { me } = useAppSession();
  const insets = useSafeAreaInsets();
  const date = todayDate();
  const [sectionId, setSectionId] = useState<string | null>(null);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);

  const sections = useLoad(() => listSections(), me ? "sections" : null);
  const options = sections.data?.sections ?? [];
  const firstSection = options[0]?.id ?? null;
  useEffect(() => {
    if (sectionId === null && firstSection) setSectionId(firstSection);
  }, [sectionId, firstSection]);

  const register = useLoad(
    () => getSectionAttendance({ sectionId: sectionId ?? "", date }),
    sectionId ? `${sectionId}:${date}` : null,
  );
  const students = register.data?.students;
  useEffect(() => {
    const saved: Record<string, Mark> = {};
    for (const student of students ?? []) {
      if (student.status === "present" || student.status === "absent") saved[student.id] = student.status;
    }
    setMarks(saved);
    setMessage(null);
  }, [students]);

  const total = students?.length ?? 0;
  const marked = useMemo(() => Object.keys(marks).length, [marks]);
  const absent = useMemo(() => Object.values(marks).filter((mark) => mark === "absent").length, [marks]);

  const set = (id: string, mark: Mark) => {
    setMessage(null);
    setMarks((current) => ({ ...current, [id]: mark }));
  };
  const markAllPresent = () => {
    setMessage(null);
    setMarks(Object.fromEntries((students ?? []).map((student) => [student.id, "present" as Mark])));
  };

  const save = async () => {
    if (!sectionId || saving || !marked) return;
    setSaving(true);
    setMessage(null);
    try {
      const result = await saveSectionAttendance({
        sectionId,
        date,
        marks: Object.entries(marks).map(([studentId, status]) => ({ studentId, status })),
      });
      success();
      setMessage({ text: `Saved ${result.saved} ${result.saved === 1 ? "mark" : "marks"}.`, bad: false });
    } catch (error) {
      const denied = error instanceof ApiError && error.status === 403;
      setMessage({
        text: denied ? "Your role can't mark attendance for this class." : "Couldn't save the register. Try again.",
        bad: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const noSections = !sections.loading && !sections.failed && options.length === 0;

  return (
    <StackScreen
      title="Attendance"
      subtitle={shortDate(date) ?? date}
      accessory={
        options.length ? <SectionPicker sections={options} selected={sectionId} onSelect={setSectionId} /> : undefined
      }
    >
      <FlatList
        data={students ?? []}
        keyExtractor={(student) => student.id}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={{ paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: space.group }}
        ListHeaderComponent={
          total ? (
            <View style={readable} className="flex-row items-center gap-item pb-item">
              <Text variant="caption" className="flex-1">
                {marked} of {total} marked · {absent} absent
              </Text>
              <Button variant="tinted" onPress={markAllPresent}>
                All present
              </Button>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={readable}>
            <View className="min-h-[64px] flex-row items-center gap-stack rounded-card bg-card px-inset py-stack">
              <View className="flex-1 gap-inline">
                <Text className="font-semibold">{item.name}</Text>
                {item.rollNumber ? <Text variant="caption">Roll {item.rollNumber}</Text> : null}
              </View>
              <MarkButton
                label="Present"
                tone="present"
                on={marks[item.id] === "present"}
                onPress={() => set(item.id, "present")}
              />
              <MarkButton
                label="Absent"
                tone="absent"
                on={marks[item.id] === "absent"}
                onPress={() => set(item.id, "absent")}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={readable}>
            {sections.loading || register.loading ? (
              <SkeletonRows />
            ) : sections.failed ? (
              <ErrorState message="Couldn't load class sections." onRetry={sections.reload} />
            ) : register.failed ? (
              <ErrorState message="Couldn't load this class's register." onRetry={register.reload} />
            ) : noSections ? (
              <EmptyState message="No class sections have been added to this school yet." />
            ) : (
              <EmptyState message="No students are in this class section yet." />
            )}
          </View>
        }
      />
      {total ? (
        <View
          style={{ paddingBottom: insets.bottom + space.item }}
          className="gap-stack border-t-hairline border-border bg-background px-margin pt-item"
        >
          {message ? (
            <Text className={cn("text-sm", message.bad ? "text-destructive" : "text-muted-foreground")}>
              {message.text}
            </Text>
          ) : null}
          <Button
            onPress={() => void save()}
            disabled={saving || !marked}
            className={saving || !marked ? "opacity-60" : undefined}
          >
            {saving ? "Saving…" : "Save register"}
          </Button>
        </View>
      ) : null}
    </StackScreen>
  );
}

function Separator() {
  return <View style={{ height: space.stack }} />;
}

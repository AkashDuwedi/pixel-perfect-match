import { RefreshControl, ScrollView, View } from "react-native";

import { RegisterMark } from "@/components/RegisterMark";
import { Row, Tag } from "@/components/Row";
import { ErrorState, SkeletonRows } from "@/components/States";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { getOverview } from "@/lib/api.gen";
import { firstName, greeting, rupees, timeRange, todayDate, todayWeekday } from "@/lib/format";
import { readable } from "@/lib/layout";
import { isFamilyRole, roleLabel, workFor } from "@/lib/roles";
import { useAppSession } from "@/lib/session";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/useLoad";
import { useTabPadding } from "@/lib/useTabPadding";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="min-w-[140px] flex-1 gap-inline p-inset">
      <Text className="text-2xl font-bold">{value}</Text>
      <Text variant="caption">{label}</Text>
    </Card>
  );
}

export default function OverviewScreen() {
  const { me } = useAppSession();
  const padding = useTabPadding();
  const colors = useThemeColors();
  const date = todayDate();
  const weekday = todayWeekday();
  const { data, failed, loading, refreshing, reload } = useLoad(
    () => getOverview({ date, weekday }),
    me ? `${me.id}:${date}` : null,
  );
  if (!me) return null;

  const family = isFamilyRole(me.role);
  const work = workFor(me.role).map((item) => item.key);
  const showFees = work.includes("fees");
  const showAttendance = !family && work.includes("attendance");

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={padding}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
    >
      <View style={readable} className="gap-group">
        <View className="gap-item">
          <RegisterMark cells={6} ticked={Math.min(weekday, 6)} size={22} />
          <View className="gap-inline">
            <Text variant="caption">{greeting()}</Text>
            <Text className="text-3xl font-bold text-foreground">{firstName(me.name)}</Text>
            <Text className="text-muted-foreground">
              {roleLabel(me.role)}
              {me.school ? ` · ${me.school.name}` : ""}
            </Text>
          </View>
        </View>

        {loading && !data ? (
          <SkeletonRows rows={4} />
        ) : failed && !data ? (
          <ErrorState message="Couldn't load today's figures." onRetry={reload} />
        ) : data ? (
          <>
            {family ? (
              <View className="gap-item">
                <Text variant="subtitle">{me.role === "parent" ? "Your children" : "Your attendance"}</Text>
                {data.children.length ? (
                  data.children.map((child) => (
                    <Row
                      key={child.id}
                      title={child.name}
                      detail={child.classLabel}
                      right={
                        <Tag
                          tone="good"
                          label={
                            child.daysMarked ? `${child.daysPresent}/${child.daysMarked} days present` : "Not marked yet"
                          }
                        />
                      }
                    />
                  ))
                ) : (
                  <Card className="p-inset">
                    <Text className="text-muted-foreground">
                      This account isn't linked to a student record yet. Ask your school admin to link it.
                    </Text>
                  </Card>
                )}
              </View>
            ) : (
              <View className="flex-row flex-wrap gap-item">
                {data.counts.schools !== null ? <Stat label="Schools" value={String(data.counts.schools)} /> : null}
                <Stat label="Students" value={String(data.counts.students)} />
                <Stat label="Staff" value={String(data.counts.staff)} />
                <Stat label="Class sections" value={String(data.counts.sections)} />
              </View>
            )}

            {showAttendance ? (
              <View className="gap-item">
                <Text variant="subtitle">Today's register</Text>
                <Card className="gap-stack p-inset">
                  {data.attendance.marked ? (
                    <>
                      <Text className="text-2xl font-bold">
                        {data.attendance.present} present · {data.attendance.absent} absent
                      </Text>
                      <Text variant="caption">
                        {data.attendance.marked} of {data.counts.students} students marked
                      </Text>
                    </>
                  ) : (
                    <Text className="text-muted-foreground">No attendance marked yet today.</Text>
                  )}
                </Card>
              </View>
            ) : null}

            {showFees ? (
              <View className="gap-item">
                <Text variant="subtitle">Fees</Text>
                <Card className="gap-stack p-inset">
                  <Text className="text-2xl font-bold">{rupees(data.fees.billed - data.fees.collected)} due</Text>
                  <Text variant="caption">
                    {rupees(data.fees.collected)} paid of {rupees(data.fees.billed)} · {data.fees.dueInvoices} unpaid
                    {data.fees.dueInvoices === 1 ? " invoice" : " invoices"}
                  </Text>
                </Card>
              </View>
            ) : null}

            {work.includes("timetable") ? (
              <View className="gap-item">
                <Text variant="subtitle">Today's periods</Text>
                {data.today.length ? (
                  data.today.map((slot) => (
                    <Row
                      key={slot.id}
                      title={slot.subject}
                      detail={[slot.section, slot.room ? `Room ${slot.room}` : null].filter(Boolean).join(" · ")}
                      right={<Tag label={timeRange(slot.startTime, slot.endTime) ?? `Period ${slot.period}`} />}
                    />
                  ))
                ) : (
                  <Card className="p-inset">
                    <Text className="text-muted-foreground">No periods on today's timetable.</Text>
                  </Card>
                )}
              </View>
            ) : null}
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

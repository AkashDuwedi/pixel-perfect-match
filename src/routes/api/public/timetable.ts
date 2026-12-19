import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { classLabel, loadScope } from "@/lib/mobile-scope.server";

type Row = {
  id: string;
  period_no: number;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  subjects: { name: string } | null;
  staff: { full_name: string } | null;
  sections: { name: string; classes: { name: string } | null } | null;
};

export const Route = createFileRoute("/api/public/timetable")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getTimetable",
        summary: "A weekday's periods: the caller's own, their child's, or one section's",
        input: z.object({ weekday: z.number().int().min(1).max(7), sectionId: z.uuid().optional() }),
        output: z.object({
          // Whose periods these are: "mine" (a teacher's own), "family" (a linked student's) or "section".
          scope: z.string(),
          periods: z.array(
            z.object({
              id: z.string(),
              period: z.number(),
              subject: z.string(),
              section: z.string(),
              teacher: z.string().nullable(),
              startTime: z.string().nullable(),
              endTime: z.string().nullable(),
              room: z.string().nullable(),
            }),
          ),
        }),
        handler: async ({ input, supabase, userId }) => {
          const scope = await loadScope(supabase, userId);
          let query = supabase
            .from("timetable_slots")
            .select(
              "id, period_no, start_time, end_time, room, subjects(name), staff(full_name), sections(name, classes(name))",
            )
            .eq("weekday", input.weekday)
            .order("period_no", { ascending: true })
            .order("id", { ascending: true })
            .limit(100);

          let label = "section";
          if (scope.isFamily) {
            const sectionIds = scope.students.map((s) => s.sectionId).filter((id): id is string => Boolean(id));
            if (!sectionIds.length) return { scope: "family", periods: [] };
            query = query.in("section_id", sectionIds);
            label = "family";
          } else if (input.sectionId) {
            query = query.eq("section_id", input.sectionId);
          } else if (scope.staffId && scope.role === "teacher") {
            query = query.eq("staff_id", scope.staffId);
            label = "mine";
          } else {
            return { scope: "section", periods: [] };
          }

          const { data, error } = await query;
          if (error) throw error;
          return {
            scope: label,
            periods: ((data ?? []) as unknown as Row[]).map((slot) => ({
              id: slot.id,
              period: slot.period_no,
              subject: slot.subjects?.name ?? "Subject not set",
              section: classLabel(slot.sections?.classes?.name, slot.sections?.name),
              teacher: slot.staff?.full_name ?? null,
              startTime: slot.start_time,
              endTime: slot.end_time,
              room: slot.room,
            })),
          };
        },
      }),
    ),
  },
});

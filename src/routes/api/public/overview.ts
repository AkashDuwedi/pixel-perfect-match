import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { ABSENT_STATUSES, PRESENT_STATUSES, classLabel, loadScope } from "@/lib/mobile-scope.server";

const Period = z.object({
  id: z.string(),
  period: z.number(),
  subject: z.string(),
  section: z.string(),
  startTime: z.string().nullable(),
  endTime: z.string().nullable(),
  room: z.string().nullable(),
});

const Overview = z.object({
  counts: z.object({
    schools: z.number().nullable(),
    students: z.number(),
    staff: z.number(),
    sections: z.number(),
  }),
  attendance: z.object({ present: z.number(), absent: z.number(), marked: z.number() }),
  fees: z.object({ billed: z.number(), collected: z.number(), dueInvoices: z.number() }),
  today: z.array(Period),
  children: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      classLabel: z.string(),
      daysPresent: z.number(),
      daysMarked: z.number(),
    }),
  ),
});

type SlotRow = {
  id: string;
  period_no: number;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  subjects: { name: string } | null;
  sections: { name: string; classes: { name: string } | null } | null;
};

export const Route = createFileRoute("/api/public/overview")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getOverview",
        summary: "Today's figures for the signed-in person's role and school",
        input: z.object({ date: z.iso.date(), weekday: z.number().int().min(1).max(7) }),
        output: Overview,
        handler: async ({ input, supabase, userId }) => {
          const scope = await loadScope(supabase, userId);
          const count = async (table: "students" | "staff" | "sections" | "schools") => {
            const { count: total, error } = await supabase.from(table).select("id", { count: "exact", head: true });
            if (error) throw error;
            return total ?? 0;
          };
          const attendanceCount = async (statuses?: string[]) => {
            let query = supabase.from("attendance").select("id", { count: "exact", head: true }).eq("date", input.date);
            if (statuses) query = query.in("status", statuses);
            const { count: total, error } = await query;
            if (error) throw error;
            return total ?? 0;
          };

          const [students, staff, sections, schools, present, absent, marked] = await Promise.all([
            count("students"),
            scope.isFamily ? 0 : count("staff"),
            scope.isFamily ? 0 : count("sections"),
            scope.role === "superadmin" ? count("schools") : null,
            attendanceCount(PRESENT_STATUSES),
            attendanceCount(ABSENT_STATUSES),
            attendanceCount(),
          ]);

          // Totals across every invoice the caller may see, read a page at a time.
          const fees = { billed: 0, collected: 0, dueInvoices: 0 };
          for (let from = 0; ; from += 1000) {
            const { data, error } = await supabase
              .from("fee_invoices")
              .select("id, amount, paid_amount, status")
              .order("id", { ascending: true })
              .range(from, from + 999);
            if (error) throw error;
            for (const row of data ?? []) {
              fees.billed += Number(row.amount) || 0;
              fees.collected += Number(row.paid_amount) || 0;
              if (row.status !== "paid") fees.dueInvoices += 1;
            }
            if (!data || data.length < 1000) break;
          }

          let today: z.input<typeof Period>[] = [];
          const sectionIds = scope.students.map((s) => s.sectionId).filter((id): id is string => Boolean(id));
          if ((scope.isFamily && sectionIds.length) || scope.staffId) {
            let query = supabase
              .from("timetable_slots")
              .select("id, period_no, start_time, end_time, room, subjects(name), sections(name, classes(name))")
              .eq("weekday", input.weekday)
              .order("period_no", { ascending: true })
              .order("id", { ascending: true })
              .limit(40);
            query = scope.isFamily ? query.in("section_id", sectionIds) : query.eq("staff_id", scope.staffId!);
            const { data, error } = await query;
            if (error) throw error;
            today = ((data ?? []) as unknown as SlotRow[]).map((slot) => ({
              id: slot.id,
              period: slot.period_no,
              subject: slot.subjects?.name ?? "Subject not set",
              section: classLabel(slot.sections?.classes?.name, slot.sections?.name),
              startTime: slot.start_time,
              endTime: slot.end_time,
              room: slot.room,
            }));
          }

          const children: z.input<typeof Overview>["children"] = [];
          if (scope.isFamily) {
            const since = new Date(new Date(input.date).getTime() - 30 * 864e5).toISOString().slice(0, 10);
            for (const student of scope.students) {
              const base = () =>
                supabase
                  .from("attendance")
                  .select("id", { count: "exact", head: true })
                  .eq("student_id", student.id)
                  .gte("date", since);
              const [all, here] = await Promise.all([base(), base().in("status", PRESENT_STATUSES)]);
              if (all.error) throw all.error;
              if (here.error) throw here.error;
              children.push({
                id: student.id,
                name: student.name,
                classLabel: student.classLabel,
                daysPresent: here.count ?? 0,
                daysMarked: all.count ?? 0,
              });
            }
          }

          return {
            counts: { schools, students, staff, sections },
            attendance: { present, absent, marked },
            fees,
            today,
            children,
          };
        },
      }),
    ),
  },
});

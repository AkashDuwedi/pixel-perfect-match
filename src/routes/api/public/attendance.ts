import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/attendance")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSectionAttendance",
        summary: "One section's students with their mark for a date",
        input: z.object({ sectionId: z.uuid(), date: z.iso.date() }),
        output: z.object({
          students: z.array(
            z.object({
              id: z.string(),
              name: z.string(),
              rollNumber: z.string().nullable(),
              status: z.string().nullable(),
            }),
          ),
        }),
        handler: async ({ input, supabase }) => {
          const { data: students, error } = await supabase
            .from("students")
            .select("id, full_name, roll_number")
            .eq("section_id", input.sectionId)
            .order("full_name", { ascending: true })
            .order("id", { ascending: true })
            .limit(300);
          if (error) throw error;
          const ids = (students ?? []).map((s) => s.id);
          const marks = new Map<string, string>();
          if (ids.length) {
            const { data: rows, error: marksError } = await supabase
              .from("attendance")
              .select("student_id, status")
              .eq("date", input.date)
              .in("student_id", ids);
            if (marksError) throw marksError;
            for (const row of rows ?? []) marks.set(row.student_id, row.status);
          }
          return {
            students: (students ?? []).map((s) => ({
              id: s.id,
              name: s.full_name,
              rollNumber: s.roll_number,
              status: marks.get(s.id) ?? null,
            })),
          };
        },
      }),
      apiPost({
        name: "saveSectionAttendance",
        summary: "Save a section's attendance marks for a date",
        input: z.object({
          sectionId: z.uuid(),
          date: z.iso.date(),
          marks: z
            .array(z.object({ studentId: z.uuid(), status: z.enum(["present", "absent"]) }))
            .min(1)
            .max(300),
        }),
        output: z.object({ saved: z.number() }),
        handler: async ({ input, supabase, userId }) => {
          const { data: section, error: sectionError } = await supabase
            .from("sections")
            .select("id, school_id")
            .eq("id", input.sectionId)
            .maybeSingle();
          if (sectionError) throw sectionError;
          if (!section) throw apiError(404, "Section not found");

          // Only students who really sit in this section can be marked through it.
          const { data: members, error: membersError } = await supabase
            .from("students")
            .select("id")
            .eq("section_id", section.id)
            .limit(300);
          if (membersError) throw membersError;
          const allowed = new Set((members ?? []).map((m) => m.id));
          const rows = input.marks
            .filter((mark) => allowed.has(mark.studentId))
            .map((mark) => ({
              school_id: section.school_id,
              section_id: section.id,
              student_id: mark.studentId,
              date: input.date,
              status: mark.status,
              marked_by: userId,
            }));
          if (!rows.length) throw apiError(400, "None of these students are in this section");

          const { data, error } = await supabase
            .from("attendance")
            .upsert(rows, { onConflict: "student_id,date" })
            .select("id");
          if (error) throw error;
          if (!data?.length) throw apiError(403, "Your role cannot mark attendance for this section");
          return { saved: data.length };
        },
      }),
    ),
  },
});

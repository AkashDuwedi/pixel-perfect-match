import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { classLabel } from "@/lib/mobile-scope.server";

const PAGE = 40;

type Row = {
  id: string;
  full_name: string;
  admission_number: string;
  roll_number: string | null;
  status: string;
  classes: { name: string } | null;
  sections: { name: string } | null;
};

export const Route = createFileRoute("/api/public/students")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStudents",
        summary: "Students the signed-in person may see, a page at a time",
        input: z.object({ search: z.string().trim().max(80).optional(), offset: z.number().int().min(0).optional() }),
        output: z.object({
          students: z.array(
            z.object({
              id: z.string(),
              name: z.string(),
              admissionNumber: z.string(),
              rollNumber: z.string().nullable(),
              classLabel: z.string(),
              status: z.string(),
            }),
          ),
          nextOffset: z.number().nullable(),
        }),
        handler: async ({ input, supabase }) => {
          const offset = input.offset ?? 0;
          let query = supabase
            .from("students")
            .select("id, full_name, admission_number, roll_number, status, classes(name), sections(name)")
            .order("full_name", { ascending: true })
            .order("id", { ascending: true })
            .range(offset, offset + PAGE - 1);
          const search = input.search?.replace(/[%_\\]/g, "");
          if (search) query = query.ilike("full_name", `%${search}%`);
          const { data, error } = await query;
          if (error) throw error;
          const rows = (data ?? []) as unknown as Row[];
          return {
            students: rows.map((s) => ({
              id: s.id,
              name: s.full_name,
              admissionNumber: s.admission_number,
              rollNumber: s.roll_number,
              classLabel: classLabel(s.classes?.name, s.sections?.name),
              status: s.status,
            })),
            nextOffset: rows.length === PAGE ? offset + rows.length : null,
          };
        },
      }),
    ),
  },
});

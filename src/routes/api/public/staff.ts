import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const PAGE = 40;

export const Route = createFileRoute("/api/public/staff")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStaff",
        summary: "Staff the signed-in person may see, a page at a time",
        input: z.object({ search: z.string().trim().max(80).optional(), offset: z.number().int().min(0).optional() }),
        output: z.object({
          staff: z.array(
            z.object({
              id: z.string(),
              name: z.string(),
              employeeCode: z.string(),
              designation: z.string().nullable(),
              department: z.string().nullable(),
              subject: z.string().nullable(),
              status: z.string(),
            }),
          ),
          nextOffset: z.number().nullable(),
        }),
        handler: async ({ input, supabase }) => {
          const offset = input.offset ?? 0;
          let query = supabase
            .from("staff")
            .select("id, full_name, employee_code, designation, department, subject, status")
            .order("full_name", { ascending: true })
            .order("id", { ascending: true })
            .range(offset, offset + PAGE - 1);
          const search = input.search?.replace(/[%_\\]/g, "");
          if (search) query = query.ilike("full_name", `%${search}%`);
          const { data, error } = await query;
          if (error) throw error;
          const rows = data ?? [];
          return {
            staff: rows.map((s) => ({
              id: s.id,
              name: s.full_name,
              employeeCode: s.employee_code,
              designation: s.designation,
              department: s.department,
              subject: s.subject,
              status: s.status,
            })),
            nextOffset: rows.length === PAGE ? offset + rows.length : null,
          };
        },
      }),
    ),
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const PAGE = 40;

export const Route = createFileRoute("/api/public/schools")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listSchools",
        summary: "Schools the signed-in person may see",
        input: z.object({ offset: z.number().int().min(0).optional() }),
        output: z.object({
          schools: z.array(
            z.object({
              id: z.string(),
              name: z.string(),
              code: z.string(),
              city: z.string().nullable(),
              isActive: z.boolean(),
              plan: z.string(),
              subscriptionStatus: z.string(),
            }),
          ),
          nextOffset: z.number().nullable(),
        }),
        handler: async ({ input, supabase }) => {
          const offset = input.offset ?? 0;
          const { data, error } = await supabase
            .from("schools")
            .select("id, name, code, city, is_active, subscription_plan, subscription_status")
            .order("name", { ascending: true })
            .order("id", { ascending: true })
            .range(offset, offset + PAGE - 1);
          if (error) throw error;
          const rows = data ?? [];
          return {
            schools: rows.map((s) => ({
              id: s.id,
              name: s.name,
              code: s.code,
              city: s.city,
              isActive: s.is_active,
              plan: s.subscription_plan,
              subscriptionStatus: s.subscription_status,
            })),
            nextOffset: rows.length === PAGE ? offset + rows.length : null,
          };
        },
      }),
    ),
  },
});

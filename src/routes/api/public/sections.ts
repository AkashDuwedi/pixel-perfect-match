import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { classLabel } from "@/lib/mobile-scope.server";

type Row = { id: string; name: string; classes: { name: string; grade_level: number | null } | null };

export const Route = createFileRoute("/api/public/sections")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listSections",
        summary: "Class sections the signed-in person may see",
        output: z.object({ sections: z.array(z.object({ id: z.string(), label: z.string() })) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("sections")
            .select("id, name, classes(name, grade_level)")
            .order("name", { ascending: true })
            .order("id", { ascending: true })
            .limit(500);
          if (error) throw error;
          const rows = (data ?? []) as unknown as Row[];
          return {
            sections: rows
              .map((s) => ({
                id: s.id,
                label: classLabel(s.classes?.name, s.name),
                grade: s.classes?.grade_level ?? 99,
              }))
              .sort((a, b) => a.grade - b.grade || a.label.localeCompare(b.label)),
          };
        },
      }),
    ),
  },
});

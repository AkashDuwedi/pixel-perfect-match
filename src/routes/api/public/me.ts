import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

const Me = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  phone: z.string().nullable(),
  role: z.string(),
  // Set when this account may not use the app: the phone signs out and shows it.
  accessMessage: z.string().nullable(),
  school: z
    .object({
      id: z.string(),
      name: z.string(),
      code: z.string(),
      city: z.string().nullable(),
      board: z.string().nullable(),
      academicYear: z.string().nullable(),
    })
    .nullable(),
});

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        summary: "The signed-in person's saved name, role and school",
        output: Me,
        handler: async ({ supabase, userId }) => {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("id, email, full_name, first_name, last_name, phone, status, role, school_id")
            .eq("id", userId)
            .maybeSingle();
          if (error) throw error;
          if (!profile) throw apiError(403, "No Vedaalay profile is linked to this account");

          let school: z.input<typeof Me>["school"] = null;
          let accessMessage: string | null = null;
          if (profile.status && profile.status !== "active") {
            accessMessage = "This account is not active. Contact your school admin.";
          }
          if (profile.school_id) {
            const { data: row, error: schoolError } = await supabase
              .from("schools")
              .select("id, name, code, city, board, academic_year, is_active")
              .eq("id", profile.school_id)
              .maybeSingle();
            if (schoolError) throw schoolError;
            if (row) {
              school = {
                id: row.id,
                name: row.name,
                code: row.code,
                city: row.city,
                board: row.board,
                academicYear: row.academic_year,
              };
              if (!row.is_active && profile.role !== "superadmin") {
                accessMessage = "Your school is currently offline on Vedaalay. Contact your school admin.";
              }
            }
          }

          const name =
            profile.full_name?.trim() ||
            [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() ||
            profile.email;
          return {
            id: profile.id,
            email: profile.email,
            name,
            phone: profile.phone,
            role: profile.role,
            accessMessage,
            school,
          };
        },
      }),
    ),
  },
});

// Works out what the signed-in phone user is: their role, school, staff record and linked students.
// Every lookup runs as the caller, so the database's own access rules decide what comes back.
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { apiError } from "./api-route";

export type AppRole = Database["public"]["Enums"]["app_role"];

export const FAMILY_ROLES: AppRole[] = ["parent", "student"];
export const PRESENT_STATUSES = ["present", "P", "L", "late"];
export const ABSENT_STATUSES = ["absent", "A"];

export interface LinkedStudent {
  id: string;
  name: string;
  sectionId: string | null;
  classLabel: string;
}

export interface MobileScope {
  role: AppRole;
  schoolId: string | null;
  isFamily: boolean;
  staffId: string | null;
  students: LinkedStudent[];
}

type StudentRow = {
  id: string;
  full_name: string;
  section_id: string | null;
  classes: { name: string } | null;
  sections: { name: string } | null;
};

export function classLabel(className?: string | null, sectionName?: string | null): string {
  return [className, sectionName].filter(Boolean).join(" - ") || "Class not set";
}

export async function loadScope(supabase: SupabaseClient<Database>, userId: string): Promise<MobileScope> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, school_id")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!profile) throw apiError(403, "No Vedaalay profile is linked to this account");

  const isFamily = FAMILY_ROLES.includes(profile.role);
  let staffId: string | null = null;
  let students: LinkedStudent[] = [];

  if (isFamily) {
    // The access rules limit a parent or student to their own linked students.
    const { data, error: studentsError } = await supabase
      .from("students")
      .select("id, full_name, section_id, classes(name), sections(name)")
      .order("full_name", { ascending: true })
      .limit(20);
    if (studentsError) throw studentsError;
    students = ((data ?? []) as unknown as StudentRow[]).map((s) => ({
      id: s.id,
      name: s.full_name,
      sectionId: s.section_id,
      classLabel: classLabel(s.classes?.name, s.sections?.name),
    }));
  } else {
    const { data: staff, error: staffError } = await supabase
      .from("staff")
      .select("id")
      .eq("profile_id", userId)
      .limit(1)
      .maybeSingle();
    if (staffError) throw staffError;
    staffId = staff?.id ?? null;
  }

  return { role: profile.role, schoolId: profile.school_id, isFamily, staffId, students };
}

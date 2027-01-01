// What each Vedaalay role sees on the phone. The server decides what data comes back; this only picks the menu.
import type { Href } from "expo-router";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export const roleLabels: Record<string, string> = {
  superadmin: "Super Admin",
  admin: "School Admin",
  principal: "Principal",
  counselor: "Counselor",
  coordinator: "Coordinator",
  teacher: "Teacher",
  parent: "Parent",
  student: "Student",
  receptionist: "Receptionist",
  accounts: "Accounts",
  hr: "HR",
};

export function roleLabel(role: string): string {
  return roleLabels[role] ?? role;
}

export function isFamilyRole(role: string): boolean {
  return role === "parent" || role === "student";
}

export type WorkKey = "schools" | "students" | "staff" | "attendance" | "timetable" | "fees";

export interface WorkItem {
  key: WorkKey;
  title: string;
  detail: string;
  href: Href;
  sf: SFSymbol;
  md: AndroidSymbol;
}

const items: Record<WorkKey, WorkItem> = {
  schools: { key: "schools", title: "Schools", detail: "Every school on Vedaalay", href: "/schools", sf: "building.2", md: "domain" },
  students: { key: "students", title: "Students", detail: "Find a student and their class", href: "/students", sf: "graduationcap", md: "school" },
  staff: { key: "staff", title: "Staff", detail: "Teachers and school staff", href: "/staff", sf: "person.2", md: "group" },
  attendance: { key: "attendance", title: "Attendance", detail: "Mark today's register", href: "/attendance", sf: "checkmark.circle", md: "check_circle" },
  timetable: { key: "timetable", title: "Timetable", detail: "Periods for each day", href: "/timetable", sf: "calendar", md: "calendar_month" },
  fees: { key: "fees", title: "Fees", detail: "Invoices and payments", href: "/fees", sf: "banknote", md: "payments" },
};

const byRole: Record<string, WorkKey[]> = {
  superadmin: ["schools", "students", "staff", "attendance", "timetable", "fees"],
  admin: ["students", "staff", "attendance", "timetable", "fees"],
  principal: ["students", "staff", "attendance", "timetable", "fees"],
  coordinator: ["attendance", "timetable", "students", "staff"],
  teacher: ["attendance", "timetable", "students"],
  counselor: ["students", "timetable"],
  receptionist: ["students", "staff"],
  accounts: ["fees", "students"],
  hr: ["staff"],
  parent: ["timetable", "fees"],
  student: ["timetable", "fees"],
};

export function workFor(role: string): WorkItem[] {
  const family = isFamilyRole(role);
  return (byRole[role] ?? []).map((key) => {
    const item = items[key];
    if (!family) return item;
    if (key === "timetable") return { ...item, detail: role === "parent" ? "Your child's periods" : "Your periods for each day" };
    if (key === "fees") return { ...item, detail: "What is due and what is paid" };
    return item;
  });
}

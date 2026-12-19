// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface GetMeOutput {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  accessMessage: string | null;
  school: {
    id: string;
    name: string;
    code: string;
    city: string | null;
    board: string | null;
    academicYear: string | null;
  } | null;
}
/** The signed-in person's saved name, role and school */
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`);
}

export interface GetOverviewInput {
  date: string;
  weekday: number;
}
export interface GetOverviewOutput {
  counts: {
    schools: number | null;
    students: number;
    staff: number;
    sections: number;
  };
  attendance: {
    present: number;
    absent: number;
    marked: number;
  };
  fees: {
    billed: number;
    collected: number;
    dueInvoices: number;
  };
  today: {
    id: string;
    period: number;
    subject: string;
    section: string;
    startTime: string | null;
    endTime: string | null;
    room: string | null;
  }[];
  children: {
    id: string;
    name: string;
    classLabel: string;
    daysPresent: number;
    daysMarked: number;
  }[];
}
/** Today's figures for the signed-in person's role and school */
export function getOverview(input: GetOverviewInput): Promise<GetOverviewOutput> {
  return api.get<GetOverviewOutput>(`/api/public/overview` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetSectionAttendanceInput {
  sectionId: string;
  date: string;
}
export interface GetSectionAttendanceOutput {
  students: {
    id: string;
    name: string;
    rollNumber: string | null;
    status: string | null;
  }[];
}
/** One section's students with their mark for a date */
export function getSectionAttendance(input: GetSectionAttendanceInput): Promise<GetSectionAttendanceOutput> {
  return api.get<GetSectionAttendanceOutput>(`/api/public/attendance` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetTimetableInput {
  weekday: number;
  sectionId?: string;
}
export interface GetTimetableOutput {
  scope: string;
  periods: {
    id: string;
    period: number;
    subject: string;
    section: string;
    teacher: string | null;
    startTime: string | null;
    endTime: string | null;
    room: string | null;
  }[];
}
/** A weekday's periods: the caller's own, their child's, or one section's */
export function getTimetable(input: GetTimetableInput): Promise<GetTimetableOutput> {
  return api.get<GetTimetableOutput>(`/api/public/timetable` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListFeesInput {
  offset?: number;
}
export interface ListFeesOutput {
  invoices: {
    id: string;
    title: string;
    studentName: string;
    admissionNumber: string | null;
    amount: number;
    paidAmount: number;
    dueDate: string | null;
    paidOn: string | null;
    receiptNo: string | null;
    status: string;
  }[];
  nextOffset: number | null;
}
/** Fee invoices the signed-in person may see, unpaid first */
export function listFees(input: ListFeesInput = {}): Promise<ListFeesOutput> {
  return api.get<ListFeesOutput>(`/api/public/fees` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListSchoolsInput {
  offset?: number;
}
export interface ListSchoolsOutput {
  schools: {
    id: string;
    name: string;
    code: string;
    city: string | null;
    isActive: boolean;
    plan: string;
    subscriptionStatus: string;
  }[];
  nextOffset: number | null;
}
/** Schools the signed-in person may see */
export function listSchools(input: ListSchoolsInput = {}): Promise<ListSchoolsOutput> {
  return api.get<ListSchoolsOutput>(`/api/public/schools` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListSectionsOutput {
  sections: {
    id: string;
    label: string;
  }[];
}
/** Class sections the signed-in person may see */
export function listSections(): Promise<ListSectionsOutput> {
  return api.get<ListSectionsOutput>(`/api/public/sections`);
}

export interface ListStaffInput {
  search?: string;
  offset?: number;
}
export interface ListStaffOutput {
  staff: {
    id: string;
    name: string;
    employeeCode: string;
    designation: string | null;
    department: string | null;
    subject: string | null;
    status: string;
  }[];
  nextOffset: number | null;
}
/** Staff the signed-in person may see, a page at a time */
export function listStaff(input: ListStaffInput = {}): Promise<ListStaffOutput> {
  return api.get<ListStaffOutput>(`/api/public/staff` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListStudentsInput {
  search?: string;
  offset?: number;
}
export interface ListStudentsOutput {
  students: {
    id: string;
    name: string;
    admissionNumber: string;
    rollNumber: string | null;
    classLabel: string;
    status: string;
  }[];
  nextOffset: number | null;
}
/** Students the signed-in person may see, a page at a time */
export function listStudents(input: ListStudentsInput = {}): Promise<ListStudentsOutput> {
  return api.get<ListStudentsOutput>(`/api/public/students` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface SaveSectionAttendanceInput {
  sectionId: string;
  date: string;
  /**
   * @minItems 1
   * @maxItems 300
   */
  marks: {
    studentId: string;
    status: "present" | "absent";
  }[];
}
export interface SaveSectionAttendanceOutput {
  saved: number;
}
/** Save a section's attendance marks for a date */
export function saveSectionAttendance(input: SaveSectionAttendanceInput): Promise<SaveSectionAttendanceOutput> {
  return api.post<SaveSectionAttendanceOutput>(`/api/public/attendance`, input);
}

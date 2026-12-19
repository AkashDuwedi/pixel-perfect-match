import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const PAGE = 40;

type Row = {
  id: string;
  title: string;
  amount: number;
  paid_amount: number;
  due_date: string | null;
  paid_on: string | null;
  receipt_no: string | null;
  status: string;
  students: { full_name: string; admission_number: string } | null;
};

export const Route = createFileRoute("/api/public/fees")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listFees",
        summary: "Fee invoices the signed-in person may see, unpaid first",
        input: z.object({ offset: z.number().int().min(0).optional() }),
        output: z.object({
          invoices: z.array(
            z.object({
              id: z.string(),
              title: z.string(),
              studentName: z.string(),
              admissionNumber: z.string().nullable(),
              amount: z.number(),
              paidAmount: z.number(),
              dueDate: z.string().nullable(),
              paidOn: z.string().nullable(),
              receiptNo: z.string().nullable(),
              status: z.string(),
            }),
          ),
          nextOffset: z.number().nullable(),
        }),
        handler: async ({ input, supabase }) => {
          const offset = input.offset ?? 0;
          const { data, error } = await supabase
            .from("fee_invoices")
            .select(
              "id, title, amount, paid_amount, due_date, paid_on, receipt_no, status, students(full_name, admission_number)",
            )
            .order("status", { ascending: true })
            .order("due_date", { ascending: true, nullsFirst: false })
            .order("id", { ascending: true })
            .range(offset, offset + PAGE - 1);
          if (error) throw error;
          const rows = (data ?? []) as unknown as Row[];
          return {
            invoices: rows.map((f) => ({
              id: f.id,
              title: f.title,
              studentName: f.students?.full_name ?? "Student",
              admissionNumber: f.students?.admission_number ?? null,
              amount: Number(f.amount) || 0,
              paidAmount: Number(f.paid_amount) || 0,
              dueDate: f.due_date,
              paidOn: f.paid_on,
              receiptNo: f.receipt_no,
              status: f.status,
            })),
            nextOffset: rows.length === PAGE ? offset + rows.length : null,
          };
        },
      }),
    ),
  },
});

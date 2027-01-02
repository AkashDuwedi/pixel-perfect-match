import { View } from "react-native";

import { PagedList } from "@/components/PagedList";
import { Tag } from "@/components/Row";
import { StackScreen } from "@/components/StackScreen";
import { Text } from "@/components/ui/Text";
import { listFees } from "@/lib/api.gen";
import { rupees, shortDate } from "@/lib/format";
import { usePaged } from "@/lib/useLoad";

export default function FeesScreen() {
  const list = usePaged(
    (offset) => listFees({ offset }).then((page) => ({ items: page.invoices, nextOffset: page.nextOffset })),
    "fees",
  );
  return (
    <StackScreen title="Fees" subtitle="Unpaid invoices first">
      <PagedList
        list={list}
        keyOf={(invoice) => invoice.id}
        empty="No fee invoices yet."
        error="Couldn't load fee invoices."
        render={(invoice) => {
          const paid = invoice.status === "paid";
          const due = invoice.amount - invoice.paidAmount;
          return (
            <View className="gap-stack rounded-card bg-card px-inset py-item">
              <View className="flex-row items-center gap-item">
                <Text className="flex-1 font-semibold">{invoice.title}</Text>
                <Tag label={invoice.status} tone={paid ? "good" : "warn"} />
              </View>
              <Text variant="caption">
                {[invoice.studentName, invoice.admissionNumber ? `Adm. ${invoice.admissionNumber}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
              <View className="flex-row items-end gap-item">
                <Text className="flex-1 text-xl font-bold">{rupees(paid ? invoice.amount : due)}</Text>
                <Text variant="caption">
                  {paid
                    ? `Paid ${shortDate(invoice.paidOn) ?? ""}${invoice.receiptNo ? ` · ${invoice.receiptNo}` : ""}`
                    : `Due ${shortDate(invoice.dueDate) ?? "date not set"}`}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </StackScreen>
  );
}

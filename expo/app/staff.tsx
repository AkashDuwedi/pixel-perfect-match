import { useState } from "react";

import { PagedList } from "@/components/PagedList";
import { Row, Tag } from "@/components/Row";
import { StackScreen } from "@/components/StackScreen";
import { Input } from "@/components/ui/Input";
import { listStaff } from "@/lib/api.gen";
import { useDebounced } from "@/lib/useDebounced";
import { usePaged } from "@/lib/useLoad";

export default function StaffScreen() {
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim());
  const list = usePaged(
    (offset) =>
      listStaff({ offset, ...(term ? { search: term } : {}) }).then((page) => ({
        items: page.staff,
        nextOffset: page.nextOffset,
      })),
    term,
  );
  return (
    <StackScreen
      title="Staff"
      accessory={
        <Input
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name or employee code"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search staff"
          className="bg-card"
        />
      }
    >
      <PagedList
        list={list}
        keyOf={(person) => person.id}
        empty={term ? `No staff member matches "${term}".` : "No staff have been added to this school yet."}
        error="Couldn't load staff."
        render={(person) => (
          <Row
            title={person.name}
            detail={[person.designation, person.department ?? person.subject, person.employeeCode]
              .filter(Boolean)
              .join(" · ")}
            right={person.status !== "active" ? <Tag label={person.status} tone="warn" /> : undefined}
          />
        )}
      />
    </StackScreen>
  );
}

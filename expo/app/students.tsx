import { useState } from "react";

import { PagedList } from "@/components/PagedList";
import { Row, Tag } from "@/components/Row";
import { StackScreen } from "@/components/StackScreen";
import { Input } from "@/components/ui/Input";
import { listStudents } from "@/lib/api.gen";
import { useDebounced } from "@/lib/useDebounced";
import { usePaged } from "@/lib/useLoad";

export default function StudentsScreen() {
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim());
  const list = usePaged(
    (offset) =>
      listStudents({ offset, ...(term ? { search: term } : {}) }).then((page) => ({
        items: page.students,
        nextOffset: page.nextOffset,
      })),
    term,
  );
  return (
    <StackScreen
      title="Students"
      accessory={
        <Input
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name or admission number"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search students"
          className="bg-card"
        />
      }
    >
      <PagedList
        list={list}
        keyOf={(student) => student.id}
        empty={term ? `No student matches "${term}".` : "No students have been added to this school yet."}
        error="Couldn't load students."
        render={(student) => (
          <Row
            title={student.name}
            detail={[
              student.classLabel,
              `Adm. ${student.admissionNumber}`,
              student.rollNumber ? `Roll ${student.rollNumber}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
            right={student.status !== "active" ? <Tag label={student.status} tone="warn" /> : undefined}
          />
        )}
      />
    </StackScreen>
  );
}

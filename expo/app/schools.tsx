import { PagedList } from "@/components/PagedList";
import { Row, Tag } from "@/components/Row";
import { StackScreen } from "@/components/StackScreen";
import { listSchools } from "@/lib/api.gen";
import { usePaged } from "@/lib/useLoad";

export default function SchoolsScreen() {
  const list = usePaged(
    (offset) => listSchools({ offset }).then((page) => ({ items: page.schools, nextOffset: page.nextOffset })),
    "schools",
  );
  return (
    <StackScreen title="Schools" subtitle="Every school on Vedaalay">
      <PagedList
        list={list}
        keyOf={(school) => school.id}
        empty="No schools have been enrolled yet. Enroll the first one on the Vedaalay website."
        error="Couldn't load schools."
        render={(school) => (
          <Row
            title={school.name}
            detail={[school.code, school.city, `${school.plan} plan`].filter(Boolean).join(" · ")}
            right={
              <Tag label={school.isActive ? "Online" : "Offline"} tone={school.isActive ? "good" : "warn"} />
            }
          />
        )}
      />
    </StackScreen>
  );
}

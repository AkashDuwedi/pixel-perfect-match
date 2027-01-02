import { ScrollView, View } from "react-native";

import { Chip } from "@/components/Chip";
import { space } from "@/lib/theme";

export interface SectionOption {
  id: string;
  label: string;
}

/** A sideways row of class sections; `first` adds a leading choice such as "My periods". */
export function SectionPicker({
  sections,
  selected,
  onSelect,
  first,
}: {
  sections: SectionOption[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  first?: string;
}) {
  return (
    <View style={{ marginHorizontal: -space.margin }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}
      >
        {first ? <Chip label={first} selected={selected === null} onPress={() => onSelect(null)} /> : null}
        {sections.map((section) => (
          <Chip
            key={section.id}
            label={section.label}
            selected={selected === section.id}
            onPress={() => onSelect(section.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

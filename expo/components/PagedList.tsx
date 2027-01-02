import type { ReactElement } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, ErrorState, SkeletonRows } from "@/components/States";
import { readable } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";

interface PagedListProps<T> {
  list: { items: T[]; loading: boolean; loadingMore: boolean; failed: boolean; loadMore: () => void; retry: () => void };
  keyOf: (item: T) => string;
  render: (item: T) => ReactElement;
  empty: string;
  error: string;
}

/** A growing list under a StackScreen title: skeleton, error, empty and load-more handled in one place. */
export function PagedList<T>({ list, keyOf, render, empty, error }: PagedListProps<T>) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  return (
    <FlatList
      data={list.loading || list.failed ? [] : list.items}
      keyExtractor={keyOf}
      renderItem={({ item }) => <View style={readable}>{render(item)}</View>}
      keyboardShouldPersistTaps="handled"
      onEndReached={list.loadMore}
      onEndReachedThreshold={0.4}
      ItemSeparatorComponent={Separator}
      contentContainerStyle={{
        paddingHorizontal: space.margin,
        paddingTop: space.stack,
        paddingBottom: insets.bottom + space.group,
      }}
      ListEmptyComponent={
        <View style={readable}>
          {list.loading ? (
            <SkeletonRows />
          ) : list.failed ? (
            <ErrorState message={error} onRetry={list.retry} />
          ) : (
            <EmptyState message={empty} />
          )}
        </View>
      }
      ListFooterComponent={
        list.loadingMore ? <ActivityIndicator color={colors.primary} style={{ marginTop: space.inset }} /> : undefined
      }
    />
  );
}

function Separator() {
  return <View style={{ height: space.stack }} />;
}

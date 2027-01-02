// The app's tabs, defined once for the phone tab bar and Quick view's.
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}

export const tabs: AppTab[] = [
  { name: "overview", title: "Overview", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "work", title: "Work", sf: { default: "square.grid.2x2", selected: "square.grid.2x2.fill" }, md: "grid_view", web: "grid_view" },
  { name: "account", title: "Account", sf: { default: "person.crop.circle", selected: "person.crop.circle.fill" }, md: "account_circle", web: "account_circle" },
];

/** Selected-tab colour on the phones' tab bars and Quick view's. */
export const accent = "#4338ca";
/** Android's selected-tab pill. */
export const accentTint = "#e0e7ff";

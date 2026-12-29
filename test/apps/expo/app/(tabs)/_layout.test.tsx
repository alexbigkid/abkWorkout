import { Children, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";

import TabsLayout from "../../../../../src/apps/expo/app/(tabs)/_layout";

type ScreenProps = { name: string; options: { title: string; tabBarIcon: () => unknown } };

function screens(): ScreenProps[] {
  const tabs = TabsLayout() as ReactElement<{ children: ReactNode }>;
  return Children.toArray(tabs.props.children)
    .filter(isValidElement)
    .map((child) => child.props as ScreenProps);
}

describe("TabsLayout", () => {
  it("shows the five tabs with their labels", () => {
    expect(screens().map((s) => s.options.title)).toEqual(["Timer", "Library", "Guides", "Favorites", "Settings"]);
  });

  it("draws no icon placeholder on any tab", () => {
    for (const screen of screens()) {
      expect(screen.options.tabBarIcon()).toBeNull();
    }
  });
});

import { NAVIGATION, navigationFor } from "./navigation";
import { AREA_HOME } from "./auth/access";

describe("role-based navigation", () => {
  it.each(Object.keys(NAVIGATION) as (keyof typeof NAVIGATION)[])("%s nav stays inside its own area", (area) => {
    const items = navigationFor(area).flatMap((s) => s.items);
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) expect(item.href.startsWith(AREA_HOME[area])).toBe(true);
  });

  it("only the home of each area is available in phase 1; everything else is marked coming soon", () => {
    for (const [area, sections] of Object.entries(NAVIGATION)) {
      const available = sections.flatMap((s) => s.items).filter((i) => i.status === "available");
      expect(available.map((i) => i.href)).toEqual([AREA_HOME[area as keyof typeof AREA_HOME]]);
      for (const i of sections.flatMap((s) => s.items)) {
        if (i.status === "coming_soon") expect(i.phase).toBeGreaterThan(1);
      }
    }
  });

  it("brands do not see creator-only modules and vice versa", () => {
    const brandLabels = navigationFor("brand").flatMap((s) => s.items.map((i) => i.label));
    expect(brandLabels).not.toContain("Media kit");
    const creatorLabels = navigationFor("creator").flatMap((s) => s.items.map((i) => i.label));
    expect(creatorLabels).not.toContain("Discover creators");
  });

  it("hrefs are unique within each area", () => {
    for (const sections of Object.values(NAVIGATION)) {
      const hrefs = sections.flatMap((s) => s.items.map((i) => i.href));
      expect(new Set(hrefs).size).toBe(hrefs.length);
    }
  });
});

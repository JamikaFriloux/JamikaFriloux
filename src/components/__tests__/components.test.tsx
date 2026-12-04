import { render, screen, within } from "@testing-library/react";
import { DemoDataNotice } from "@/components/brand/demo";
import { DemoPreview } from "@/components/dashboard/demo-preview";
import { ChecklistCard } from "@/components/dashboard/checklist-card";
import { SideNav } from "@/components/layout/side-nav";
import { creatorPreviewMetrics, DEMO_LABEL } from "@/lib/demo-data";
import { creatorChecklist } from "@/lib/dashboard/checklist";
import { navigationFor } from "@/lib/navigation";

vi.mock("next/navigation", () => ({ usePathname: () => "/creator" }));

describe("demo data labelling", () => {
  it("DemoDataNotice always shows the demo label", () => {
    render(<DemoDataNotice><p>x</p></DemoDataNotice>);
    const region = screen.getByRole("region", { name: "Demo data preview" });
    expect(within(region).getByText("Demo data")).toBeInTheDocument();
    expect(within(region).getByText(DEMO_LABEL)).toBeInTheDocument();
  });

  it("DemoPreview renders every metric inside the labelled region", () => {
    render(<DemoPreview title="Preview" metrics={creatorPreviewMetrics} chartLabel="Reach" />);
    const region = screen.getByRole("region", { name: "Demo data preview" });
    for (const m of creatorPreviewMetrics) expect(within(region).getByText(m.value)).toBeInTheDocument();
    expect(within(region).getByText("Reach (demo)")).toBeInTheDocument();
  });
});

describe("SideNav", () => {
  it("renders available items as links and coming-soon items as disabled text", () => {
    render(<SideNav sections={navigationFor("creator")} />);
    const home = screen.getByRole("link", { name: "Home" });
    expect(home).toHaveAttribute("href", "/creator");
    expect(home).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link", { name: /Opportunities/ })).not.toBeInTheDocument();
    expect(screen.getByText("Opportunities").closest("[aria-disabled]")).toHaveAttribute("aria-disabled", "true");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});

describe("ChecklistCard", () => {
  it("shows progress and marks unreleased items", () => {
    render(<ChecklistCard title="Setup" items={creatorChecklist({ displayName: "A", handle: "a", niches: [], bio: null, location: null })} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "25");
    expect(screen.getAllByText("Not yet available").length).toBe(2);
  });
});

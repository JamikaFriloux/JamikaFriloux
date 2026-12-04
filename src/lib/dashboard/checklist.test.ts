import { brandChecklist, completion, creatorChecklist } from "./checklist";

describe("checklists", () => {
  it("computes creator completion from real fields only, ignoring unreleased items", () => {
    const items = creatorChecklist({ displayName: "Ava", handle: "ava", niches: ["Beauty"], bio: null, location: null });
    expect(completion(items)).toBe(50); // 2 of 4 actionable
    expect(items.filter((i) => i.availableInPhase).every((i) => !i.done)).toBe(true);
  });
  it("brand completion reaches 100% when all shipped items are done", () => {
    const items = brandChecklist({ companyName: "Bloom", website: "https://b.co", industry: "Tech", companySize: "1-10" });
    expect(completion(items)).toBe(100);
  });
  it("empty list is 0%", () => expect(completion([])).toBe(0));
});

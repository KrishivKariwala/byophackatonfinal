import { describe, expect, it } from "vitest";
import { PLOTS, shopSide, shopZ } from "@/components/consumer/street/geometry";
import { planLots, VACANT_W } from "@/components/consumer/street/scene/layout";
import { shopWidth } from "@/components/consumer/street/scene/art";

const three = [{ themeId: "paris-panini" }, { themeId: "smash-guys" }, { themeId: "pizza-bakery" }];

describe("the Walking Street's five plots", () => {
  it("zigzag: left, right, left, right, left", () => {
    expect(Array.from({ length: PLOTS }, (_, i) => shopSide(i))).toEqual([-1, 1, -1, 1, -1]);
    expect(PLOTS).toBe(5);
  });
  it("three restaurants take the first three plots and the other two plots are empty buildings, with nothing else on the street that looks like a shop", () => {
    const lots = planLots(three);
    expect(lots.filter((l) => l.kind === "behind")).toHaveLength(3);
    const vacant = lots.filter((l) => l.kind === "vacant");
    expect(vacant.map((l) => l.shopIndex)).toEqual([3, 4]);
    expect(vacant.map((l) => l.side)).toEqual([shopSide(3), shopSide(4)]);
    expect(vacant.every((l) => l.w === VACANT_W && l.z === shopZ(l.shopIndex!))).toBe(true);
  });
  it("with fewer restaurants (a search) there are more empty plots, never more than five plots", () => {
    expect(planLots(three.slice(0, 1)).filter((l) => l.kind === "vacant")).toHaveLength(4);
    expect(planLots([]).filter((l) => l.kind === "vacant")).toHaveLength(5);
    expect(planLots(three).filter((l) => l.kind === "vacant").length + 3).toBe(PLOTS);
  });
  it("no two buildings on the same side of the street overlap along it (restaurants, empty plots and the ordinary buildings between them)", () => {
    const lots = planLots(three).filter((l) => l.kind !== "behind" && l.kind !== "end");
    for (const side of [-1, 1] as const) {
      const spans = lots.filter((l) => l.side === side).map((l) => [l.z - l.w / 2, l.z + l.w / 2] as const).sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < spans.length; i++) expect(spans[i][0]).toBeGreaterThanOrEqual(spans[i - 1][1] - 0.2);
      // the restaurants' own frontage fits in the gaps left for them
      three.forEach((s, i) => { if (shopSide(i) === side) { const w = shopWidth(s.themeId); expect(spans.some(([a, b]) => b <= shopZ(i) - w / 2 + 0.01 || a >= shopZ(i) + w / 2 - 0.01)).toBe(true); } });
    }
  });
});

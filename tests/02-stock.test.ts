import { describe, it, expect } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";

describe("Feature 2: Stock", () => {
  it("R11-a: a new desk starts with all five items at 0", () => {
    const desk = createRationDesk();
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-a: adding a valid quantity increases stock", () => {
    const desk = createRationDesk();
    const result = desk.addStock("rice", 50);
    expect(result).toEqual({ ok: true });
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-b: adding stock accumulates", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);
    const result = desk.addStock("rice", 20);
    expect(result).toEqual({ ok: true });
    expect(desk.getStock().rice).toBe(70);
  });

  it("R12-c: quantity 0 is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("flour", 0);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/quantity/i);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R12-d: negative quantity is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("flour", -5);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/quantity/i);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R12-e: decimal quantity is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("flour", 2.5);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/quantity/i);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R12-f: unknown item is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("wheat", 10);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/item/i);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R14-a: items below Large-package amount are listed as low", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50); // rice is 50, above threshold 10
    // others remain 0 (below thresholds 20,4,4,4)
    expect(desk.getLowStockItems()).toEqual(["flour", "sugar", "oil", "daal"]);
  });

  it("R14-b: items exactly at Large-package amount are not low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 20);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 4);
    desk.addStock("oil", 4);
    desk.addStock("daal", 4);
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-c: an item just below threshold is low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 19);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 4);
    desk.addStock("oil", 4);
    desk.addStock("daal", 4);
    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R15-a: stock never goes below 0 when distribution is refused for insufficient stock", () => {
    const desk = createRationDesk();
    // register an eligible family
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    // add only 5 flour but Small package needs 10
    desk.addStock("flour", 5);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);

    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toMatch(/stock/);
    expect(desk.getStock()).toEqual({ flour: 5, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });
});

import { describe, it, expect } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";

function setupEligibleDesk() {
  const desk = createRationDesk();
  desk.registerFamily({
    name: "Rashid Ali",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
  });
  desk.addStock("flour", 30);
  desk.addStock("rice", 20);
  desk.addStock("sugar", 10);
  desk.addStock("oil", 10);
  desk.addStock("daal", 10);
  return desk;
}

describe("Feature 3: Distribution day", () => {
  it("R16-a: eligible family receives ration and gets a slip and package", () => {
    const desk = setupEligibleDesk();
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.slip).toBe("SLIP-0001");
      expect(result.package).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    }
  });

  it("R16-b: review family is refused with a clear message and nothing changes", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-2222222-2",
      phone: "03001234568",
      area: "Korangi",
      members: 5,
      income: 50000, // 10000 per person => review
    });
    desk.addStock("flour", 30);
    desk.addStock("rice", 20);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    const before = desk.getStock();

    const result = desk.distribute("42101-2222222-2", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toMatch(/review|supervisor/);
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-c: not-eligible family is refused with a clear message and nothing changes", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Zafar Khan",
      cnic: "42101-3333333-3",
      phone: "03001234569",
      area: "Lyari",
      members: 1,
      income: 20000, // 20000 per person => not eligible
    });
    desk.addStock("flour", 30);
    desk.addStock("rice", 20);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    const before = desk.getStock();

    const result = desk.distribute("42101-3333333-3", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toMatch(/not eligible/);
    expect(desk.getStock()).toEqual(before);
  });

  it("R17-a: unregistered CNIC is refused", () => {
    const desk = createRationDesk();
    const result = desk.distribute("42101-9999999-9", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toMatch(/not registered/);
  });

  it("R18-a: same family cannot receive ration twice in the same month", () => {
    const desk = setupEligibleDesk();
    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(first.ok).toBe(true);
    const stockAfterFirst = desk.getStock();

    const second = desk.distribute("42101-1234567-1", "2026-12-20");
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.toLowerCase()).toMatch(/already|month/);
    expect(desk.getStock()).toEqual(stockAfterFirst);
  });

  it("R18-b: family served in December can be served again in January (new month)", () => {
    const desk = setupEligibleDesk();
    // extra stock for second month
    desk.addStock("flour", 20);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 4);
    desk.addStock("oil", 4);
    desk.addStock("daal", 4);

    const dec = desk.distribute("42101-1234567-1", "2026-12-31");
    expect(dec.ok).toBe(true);

    const jan = desk.distribute("42101-1234567-1", "2027-01-01");
    expect(jan.ok).toBe(true);
  });

  it("R19-a: family of 4 gets the Small package", () => {
    const desk = setupEligibleDesk(); // 4 members
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.package).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    }
  });

  it("R19-b: family of 5 gets the Large package", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Hina Bano",
      cnic: "42101-4444444-4",
      phone: "03001234570",
      area: "Malir",
      members: 5,
      income: 25000,
    });
    desk.addStock("flour", 30);
    desk.addStock("rice", 20);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);

    const result = desk.distribute("42101-4444444-4", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.package).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    }
  });

  it("R19-c: insufficient stock refuses and changes nothing", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.addStock("flour", 5); // not enough (needs 10)
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);
    const before = desk.getStock();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toMatch(/stock|not enough/);
    expect(desk.getStock()).toEqual(before);
  });

  it("R20-a: giving ration reduces stock by the package amounts", () => {
    const desk = setupEligibleDesk();
    desk.distribute("42101-1234567-1", "2026-12-14");
    expect(desk.getStock()).toEqual({ flour: 20, rice: 15, sugar: 8, oil: 8, daal: 8 });
  });

  it("R21-a: successful distribution returns slip SLIP-0001", () => {
    const desk = setupEligibleDesk();
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.slip).toBe("SLIP-0001");
  });

  it("R21-b: refused attempt does not consume a slip number", () => {
    const desk = setupEligibleDesk();
    // first success
    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(first.ok).toBe(true);
    if (first.ok) expect(first.slip).toBe("SLIP-0001");

    // refused attempt (already served same month)
    const refused = desk.distribute("42101-1234567-1", "2026-12-20");
    expect(refused.ok).toBe(false);

    // register another eligible family and give ration next month/same month different family
    desk.registerFamily({
      name: "Hina Bano",
      cnic: "42101-4444444-4",
      phone: "03001234570",
      area: "Malir",
      members: 4,
      income: 20000,
    });
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);

    const second = desk.distribute("42101-4444444-4", "2026-12-14");
    expect(second.ok).toBe(true);
    if (second.ok) expect(second.slip).toBe("SLIP-0002");
  });
});

import { describe, it, expect } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";
import { formatMonthlyReportCsv } from "@/lib/report-csv";

function seedDesk() {
  const desk = createRationDesk();
  // Eligible, Orangi
  desk.registerFamily({
    name: "Rashid Ali",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
  });
  // Eligible, Lyari
  desk.registerFamily({
    name: "Hina Bano",
    cnic: "42101-2222222-2",
    phone: "03001234568",
    area: "Lyari",
    members: 4,
    income: 20000,
  });
  // Eligible, Korangi (will not be served in Dec)
  desk.registerFamily({
    name: "Sajid Khan",
    cnic: "42101-3333333-3",
    phone: "03001234569",
    area: "Korangi",
    members: 2,
    income: 10000,
  });
  // Review (should not appear in notServed)
  desk.registerFamily({
    name: "Review Person",
    cnic: "42101-4444444-4",
    phone: "03001234570",
    area: "Malir",
    members: 5,
    income: 50000, // review
  });

  desk.addStock("flour", 100);
  desk.addStock("rice", 100);
  desk.addStock("sugar", 100);
  desk.addStock("oil", 100);
  desk.addStock("daal", 100);
  return desk;
}

describe("Feature 4: Monthly report", () => {
  it("R22-a: counts families served only in the selected month", () => {
    const desk = seedDesk();
    desk.distribute("42101-1234567-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-20");
    desk.distribute("42101-3333333-3", "2027-01-03");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(2);
  });

  it("R23-a: byArea includes all 5 areas with zeros where none served", () => {
    const desk = seedDesk();
    desk.distribute("42101-1234567-1", "2026-12-05"); // Orangi
    desk.distribute("42101-2222222-2", "2026-12-20"); // Lyari

    const report = desk.getMonthlyReport("2026-12");
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 1,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R24-a: stockUsed matches the distributed package for the month", () => {
    const desk = seedDesk();
    desk.distribute("42101-1234567-1", "2026-12-05"); // small package

    const report = desk.getMonthlyReport("2026-12");
    expect(report.stockUsed).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R24-b: stockUsed sums multiple distributions in the month", () => {
    const desk = seedDesk();
    desk.distribute("42101-1234567-1", "2026-12-05"); // small
    desk.distribute("42101-2222222-2", "2026-12-20"); // small

    const report = desk.getMonthlyReport("2026-12");
    expect(report.stockUsed).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R25-a: notServed lists eligible families not served in that month (by CNIC)", () => {
    const desk = seedDesk();
    desk.distribute("42101-1234567-1", "2026-12-05"); // served A

    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).toEqual(["42101-2222222-2", "42101-3333333-3"]);
  });

  it("R25-b: notServed excludes review/not-eligible families", () => {
    const desk = seedDesk();
    // serve no one
    const report = desk.getMonthlyReport("2026-12");
    // eligible are 1,2,3; review is 4 => notServed should not include 4
    expect(report.notServed).toEqual(["42101-1234567-1", "42101-2222222-2", "42101-3333333-3"]);
    expect(report.notServed).not.toContain("42101-4444444-4");
  });

  it("R22-b: empty month returns zeros and all eligible families as not served", () => {
    const desk = seedDesk();
    const report = desk.getMonthlyReport("2026-11");
    expect(report.familiesServed).toBe(0);
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
    expect(report.stockUsed).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    expect(report.notServed).toEqual(["42101-1234567-1", "42101-2222222-2", "42101-3333333-3"]);
  });

  it("R26-a: CSV contains month, families served, all areas, all stock used, and not-served names with masked CNICs", () => {
    const desk = seedDesk();
    desk.distribute("42101-1234567-1", "2026-12-05"); // served
    const report = desk.getMonthlyReport("2026-12");

    const families = [
      desk.getFamily("42101-1234567-1")!,
      desk.getFamily("42101-2222222-2")!,
      desk.getFamily("42101-3333333-3")!,
      desk.getFamily("42101-4444444-4")!,
    ];

    const csv = formatMonthlyReportCsv("2026-12", report, families);
    expect(csv).toContain("2026-12");
    expect(csv).toContain("Families served");
    expect(csv).toContain("1");
    // all areas present
    expect(csv).toContain("Naya Nazimabad");
    expect(csv).toContain("Orangi");
    expect(csv).toContain("Korangi");
    expect(csv).toContain("Lyari");
    expect(csv).toContain("Malir");
    // all items present
    expect(csv).toContain("flour");
    expect(csv).toContain("rice");
    expect(csv).toContain("sugar");
    expect(csv).toContain("oil");
    expect(csv).toContain("daal");
    // not served shows name + masked CNIC, not full CNIC
    expect(csv).toContain("Hina Bano");
    expect(csv).toContain("42101-*******-2");
    expect(csv).not.toContain("42101-2222222-2");
  });
});

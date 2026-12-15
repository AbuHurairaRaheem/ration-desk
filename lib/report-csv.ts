import { AREAS, ITEMS, maskCnic, type Area, type Family, type Item, type MonthlyReport } from "./ration-desk";

function csvCell(value: string | number): string {
  const s = String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function row(cells: (string | number)[]): string {
  return cells.map(csvCell).join(",");
}

/**
 * Formats a monthly report as CSV (R26).
 * Includes month, families served, by-area counts (all 5), stock used (all 5),
 * and not-served eligible families (name + masked CNIC).
 */
export function formatMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  families: Family[],
): string {
  const lines: string[] = [];

  lines.push(row(["Ration Desk Monthly Report"]));
  lines.push(row(["Month", month]));
  lines.push(row(["Families served", report.familiesServed]));
  lines.push("");

  lines.push(row(["Families served by area"]));
  lines.push(row(["Area", "Families served"]));
  for (const area of AREAS as readonly Area[]) {
    lines.push(row([area, report.byArea[area] ?? 0]));
  }
  lines.push("");

  lines.push(row(["Stock used"]));
  lines.push(row(["Item", "Quantity used"]));
  for (const item of ITEMS as readonly Item[]) {
    lines.push(row([item, report.stockUsed[item] ?? 0]));
  }
  lines.push("");

  lines.push(row(["Eligible families not served"]));
  lines.push(row(["Name", "CNIC (masked)", "Area"]));
  const byCnic = new Map(families.map((f) => [f.cnic, f]));
  for (const cnic of report.notServed) {
    const family = byCnic.get(cnic);
    if (family) {
      lines.push(row([family.name, maskCnic(family.cnic), family.area]));
    } else {
      lines.push(row(["(unknown)", maskCnic(cnic), ""]));
    }
  }
  if (report.notServed.length === 0) {
    lines.push(row(["None", "", ""]));
  }

  return lines.join("\n");
}

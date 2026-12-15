"use client";

import { useEffect, useState } from "react";
import { AREAS, ITEMS, maskCnic, type Area, type Family, type Item, type MonthlyReport } from "@/lib/ration-desk";
import { formatMonthlyReportCsv } from "@/lib/report-csv";
import { loadDesk } from "../lib/desk-storage";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function currentMonth(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${yyyy}-${mm}`;
}

function emptyReport(): MonthlyReport {
  const byArea = {} as Record<Area, number>;
  for (const area of AREAS) byArea[area] = 0;
  return {
    familiesServed: 0,
    byArea,
    stockUsed: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
    notServed: [],
  };
}

export default function ReportPage() {
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport>(emptyReport());
  const [notServedFamilies, setNotServedFamilies] = useState<Family[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  async function loadReport(selectedMonth: string) {
    const desk = await loadDesk();
    const r = desk.getMonthlyReport(selectedMonth);
    setReport(r);
    const families = r.notServed
      .map((cnic) => desk.getFamily(cnic))
      .filter((f): f is Family => !!f);
    setNotServedFamilies(families);
  }

  useEffect(() => {
    const m = currentMonth();
    setMonth(m);
    void loadReport(m);
  }, []);

  function onMonthChange(value: string) {
    setMonth(value);
    setMessage(null);
    if (value) void loadReport(value);
  }

  async function downloadCsv() {
    if (!month) {
      setMessage("Select a month first.");
      return;
    }
    const desk = await loadDesk();
    const r = desk.getMonthlyReport(month);
    const families = desk.getData().families;
    const csv = formatMonthlyReportCsv(month, r, families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Feature 4</p>
        <h1>Monthly report</h1>
        <p>See how many families were helped, by area, and how much stock was used.</p>
      </div>

      <div className="stack">
        <section className="card">
          <div className="card-header">
            <h2>Choose a month</h2>
            <p className="muted">The report counts distributions in the selected calendar month.</p>
          </div>
          <div className="form-row" style={{ alignItems: "end" }}>
            <div className="field">
              <label htmlFor="month">Month</label>
              <input id="month" type="month" value={month} onChange={(e) => onMonthChange(e.target.value)} />
            </div>
            <div className="actions">
              <button type="button" className="btn" onClick={() => void downloadCsv()}>Download CSV</button>
            </div>
          </div>
          {message && <div className="message message-error" style={{ marginTop: 12 }}>{message}</div>}
        </section>

        <div className="stats">
          <div className="stat">
            <p className="stat-label">Families served</p>
            <p className="stat-value">{report.familiesServed}</p>
          </div>
          <div className="stat">
            <p className="stat-label">Areas with distributions</p>
            <p className="stat-value">{AREAS.filter((a) => report.byArea[a] > 0).length}</p>
          </div>
          <div className="stat">
            <p className="stat-label">Eligible families not served</p>
            <p className="stat-value">{report.notServed.length}</p>
          </div>
        </div>

        <div className="grid-2">
          <section className="card">
            <div className="card-header">
              <h2>Families served by area</h2>
              <p className="muted">Every area is shown, even when the count is 0.</p>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Area</th>
                    <th className="num">Families served</th>
                  </tr>
                </thead>
                <tbody>
                  {AREAS.map((area) => (
                    <tr key={area}>
                      <td>{area}</td>
                      <td className="num">{report.byArea[area]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h2>Stock used</h2>
              <p className="muted">Total quantity given out in {month || "the selected month"}.</p>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="num">Quantity used</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((item) => (
                    <tr key={item}>
                      <td style={{ textTransform: "capitalize" }}>{item}</td>
                      <td className="num">{report.stockUsed[item]}</td>
                      <td>{ITEM_UNITS[item]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="card">
          <div className="card-header">
            <h2>Eligible families not served this month</h2>
            <p className="muted">These families are eligible but did not receive ration in {month || "this month"}.</p>
          </div>
          {notServedFamilies.length === 0 && report.notServed.length === 0 ? (
            <p className="empty">No eligible families are waiting for this month.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>CNIC</th>
                    <th>Area</th>
                  </tr>
                </thead>
                <tbody>
                  {notServedFamilies.map((family) => (
                    <tr key={family.cnic}>
                      <td>{family.name}</td>
                      <td className="mono">{maskCnic(family.cnic)}</td>
                      <td>{family.area}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}


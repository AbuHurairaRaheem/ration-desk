"use client";

import { useEffect, useState } from "react";
import { maskCnic, type Item } from "@/lib/ration-desk";
import { loadDesk, saveDesk } from "../lib/desk-storage";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type SlipView = {
  slip: string;
  familyName: string;
  cnicMasked: string;
  area: string;
  date: string;
  packageSize: "Small" | "Large";
  packageItems: Record<Item, number>;
};

function todayString(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function DistributionPage() {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [slip, setSlip] = useState<SlipView | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [lowItems, setLowItems] = useState<Item[]>([]);

  async function refresh() {
    const desk = await loadDesk();
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }

  useEffect(() => {
    setDate(todayString());
    void refresh();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setSlip(null);

    const desk = await loadDesk();
    const family = desk.getFamily(cnic.trim());
    const result = desk.distribute(cnic, date);

    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      setStock(desk.getStock());
      setLowItems(desk.getLowStockItems());
      return;
    }

    await saveDesk(desk);
    const updatedStock = desk.getStock();
    setStock(updatedStock);
    setLowItems(desk.getLowStockItems());

    const pkgSize: "Small" | "Large" = result.package.flour === 20 ? "Large" : "Small";
    setSlip({
      slip: result.slip,
      familyName: family?.name ?? "(unknown)",
      cnicMasked: maskCnic(cnic.trim()),
      area: family?.area ?? "",
      date,
      packageSize: pkgSize,
      packageItems: result.package,
    });
    setMessage({ type: "success", text: `Ration given successfully. Slip: ${result.slip}` });
    setCnic("");
  }

  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Feature 3</p>
        <h1>Distribution day</h1>
        <p>Give monthly ration to an eligible family. The system checks status, month, and stock.</p>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2>Give ration</h2>
            <p className="muted">Enter the family CNIC and the distribution date.</p>
          </div>

          {message && (
            <div className={`message ${message.type === "error" ? "message-error" : "message-success"}`} role="status">
              {message.text}
            </div>
          )}

          <form className="form" onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="cnic">Family CNIC</label>
              <input id="cnic" value={cnic} onChange={(e) => setCnic(e.target.value)} placeholder="42101-1234567-1" />
            </div>
            <div className="field">
              <label htmlFor="date">Date</label>
              <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <span className="field-hint">A family can receive ration once per calendar month.</span>
            </div>
            <div className="actions">
              <button type="submit" className="btn">Give ration</button>
            </div>
          </form>

          {slip && (
            <div className="slip" aria-label="Ration slip">
              <h3>Ration slip</h3>
              <dl className="slip-grid">
                <div><dt>Slip number</dt><dd className="mono">{slip.slip}</dd></div>
                <div><dt>Family name</dt><dd>{slip.familyName}</dd></div>
                <div><dt>CNIC</dt><dd className="mono">{slip.cnicMasked}</dd></div>
                <div><dt>Area</dt><dd>{slip.area}</dd></div>
                <div><dt>Date</dt><dd>{slip.date}</dd></div>
                <div><dt>Package size</dt><dd>{slip.packageSize}</dd></div>
              </dl>
              <div className="slip-items">
                <p className="section-title">Items given</p>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th className="num">Quantity</th>
                        <th>Unit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(Object.keys(slip.packageItems) as Item[]).map((item) => (
                        <tr key={item}>
                          <td style={{ textTransform: "capitalize" }}>{item}</td>
                          <td className="num">{slip.packageItems[item]}</td>
                          <td>{ITEM_UNITS[item]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h2>Stock status</h2>
            <p className="muted">Stock updates after each successful distribution.</p>
          </div>

          {lowItems.length > 0 ? (
            <div className="message message-warn" role="status">
              <strong>Low stock warning:</strong> {lowItems.join(", ")} {lowItems.length === 1 ? "is" : "are"} running low.
            </div>
          ) : (
            <div className="message message-info" role="status">No low-stock items right now.</div>
          )}

          {!stock ? (
            <p className="empty">Loading...</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="num">Available</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {(Object.keys(stock) as Item[]).map((item) => (
                    <tr key={item}>
                      <td style={{ textTransform: "capitalize" }}>{item}</td>
                      <td className="num">{stock[item]}</td>
                      <td>{ITEM_UNITS[item]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="inline-note">If stock is not enough for a package, distribution is refused and nothing changes.</p>
        </section>
      </div>
    </div>
  );
}


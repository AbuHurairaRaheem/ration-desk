"use client";

import { useEffect, useState } from "react";
import { ITEMS, type Item } from "@/lib/ration-desk";
import { loadDesk, saveDesk } from "../lib/desk-storage";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const PACKAGES = [
  { name: "Small (1 to 4 members)", flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  { name: "Large (5 or more members)", flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
];

export default function StockPage() {
  const [item, setItem] = useState<Item>("flour");
  const [quantity, setQuantity] = useState("");
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  async function refresh() {
    const desk = await loadDesk();
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const desk = await loadDesk();
    const qty = Number(quantity);
    const result = desk.addStock(item, qty);
    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      setStock(desk.getStock());
      setLowItems(desk.getLowStockItems());
      return;
    }
    await saveDesk(desk);
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setQuantity("");
    setMessage({ type: "success", text: `Added ${qty} ${ITEM_UNITS[item]} of ${item}.` });
  }

  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Feature 2</p>
        <h1>Stock</h1>
        <p>Add ration items when supplies arrive and watch for low stock.</p>
      </div>

      <div className="grid-2">
        <div className="stack">
          <section className="card">
            <div className="card-header">
              <h2>Add stock</h2>
              <p className="muted">Quantity must be a whole number above 0.</p>
            </div>

            {message && (
              <div className={`message ${message.type === "error" ? "message-error" : "message-success"}`} role="status">
                {message.text}
              </div>
            )}

            <form className="form" onSubmit={onSubmit}>
              <div className="field">
                <label htmlFor="item">Item</label>
                <select id="item" value={item} onChange={(e) => setItem(e.target.value as Item)}>
                  {ITEMS.map((it) => (
                    <option key={it} value={it}>
                      {it} ({ITEM_UNITS[it]})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="quantity">Quantity</label>
                <input
                  id="quantity"
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 50"
                />
              </div>
              <div className="actions">
                <button type="submit" className="btn">Add stock</button>
              </div>
            </form>
          </section>

          <section className="card">
            <div className="card-header">
              <h2>Package sizes</h2>
              <p className="muted">Each family gets one package based on family size.</p>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Package</th>
                    <th className="num">Flour</th>
                    <th className="num">Rice</th>
                    <th className="num">Sugar</th>
                    <th className="num">Oil</th>
                    <th className="num">Daal</th>
                  </tr>
                </thead>
                <tbody>
                  {PACKAGES.map((p) => (
                    <tr key={p.name}>
                      <td>{p.name}</td>
                      <td className="num">{p.flour} kg</td>
                      <td className="num">{p.rice} kg</td>
                      <td className="num">{p.sugar} kg</td>
                      <td className="num">{p.oil} L</td>
                      <td className="num">{p.daal} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="card">
          <div className="card-header">
            <h2>Current stock</h2>
            <p className="muted">Stock starts at 0 and changes when items are added or ration is distributed.</p>
          </div>

          {lowItems.length > 0 ? (
            <div className="message message-warn" role="status">
              <strong>Low stock warning:</strong> {lowItems.join(", ")} {lowItems.length === 1 ? "is" : "are"} running low.
            </div>
          ) : (
            <div className="message message-success" role="status">
              All items have enough stock for a Large package.
            </div>
          )}

          {!stock ? (
            <p className="empty">Loading...</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="num">Quantity</th>
                    <th>Unit</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((it) => {
                    const isLow = lowItems.includes(it);
                    return (
                      <tr key={it}>
                        <td style={{ textTransform: "capitalize" }}>{it}</td>
                        <td className="num">{stock[it]}</td>
                        <td>{ITEM_UNITS[it]}</td>
                        <td>
                          <span className={`badge ${isLow ? "badge-low" : "badge-ok"}`}>
                            {isLow ? "Low" : "OK"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}


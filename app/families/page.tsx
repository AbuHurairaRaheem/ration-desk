"use client";

import { useEffect, useState } from "react";
import { AREAS, maskCnic, type Family, type Status } from "@/lib/ration-desk";
import { loadDesk, saveDesk } from "../lib/desk-storage";

const emptyForm = {
  name: "",
  cnic: "",
  phone: "",
  area: "",
  members: "",
  income: "",
};

function statusLabel(status: Status): string {
  if (status === "eligible") return "Eligible";
  if (status === "review") return "Review";
  return "Not eligible";
}

export default function FamiliesPage() {
  const [form, setForm] = useState(emptyForm);
  const [families, setFamilies] = useState<Family[]>([]);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const desk = loadDesk();
    setFamilies(desk.getData().families);
    setReady(true);
  }, []);

  function onChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const desk = loadDesk();

    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: Number(form.members),
      income: Number(form.income),
    });

    if (!result.ok) {
      setMessage({ type: "error", text: result.error });
      return;
    }

    saveDesk(desk);
    setFamilies(desk.getData().families);
    setForm(emptyForm);
    setMessage({
      type: "success",
      text: `Family registered. Status: ${statusLabel(result.status)}.`,
    });
  }

  return (
    <div>
      <div className="page-header">
        <p className="eyebrow">Feature 1</p>
        <h1>Families</h1>
        <p>Register a family and see if they are eligible for monthly ration.</p>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2>Register a family</h2>
            <p className="muted">All fields are required. Use made-up data only.</p>
          </div>

          {message && (
            <div className={`message ${message.type === "error" ? "message-error" : "message-success"}`} role="status">
              {message.text}
            </div>
          )}

          <form className="form" onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="name">Head of family name</label>
              <input id="name" name="name" value={form.name} onChange={onChange} placeholder="e.g. Rashid Ali" />
            </div>

            <div className="field">
              <label htmlFor="cnic">CNIC</label>
              <input id="cnic" name="cnic" value={form.cnic} onChange={onChange} placeholder="42101-1234567-1" />
              <span className="field-hint">Format: 5 digits - 7 digits - 1 digit</span>
            </div>

            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" value={form.phone} onChange={onChange} placeholder="03001234567" />
              <span className="field-hint">11 digits, starts with 03</span>
            </div>

            <div className="field">
              <label htmlFor="area">Area</label>
              <select id="area" name="area" value={form.area} onChange={onChange}>
                <option value="">Select an area</option>
                {AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="members">Family members</label>
                <input id="members" name="members" type="number" min={1} max={20} step={1} value={form.members} onChange={onChange} placeholder="1 to 20" />
              </div>
              <div className="field">
                <label htmlFor="income">Monthly income (rupees)</label>
                <input id="income" name="income" type="number" min={0} step={1} value={form.income} onChange={onChange} placeholder="Whole rupees" />
              </div>
            </div>

            <div className="actions">
              <button type="submit" className="btn">Register family</button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <h2>Registered families</h2>
            <p className="muted">CNICs are masked for privacy. Status is based on income per person.</p>
          </div>

          {!ready ? (
            <p className="empty">Loading...</p>
          ) : families.length === 0 ? (
            <p className="empty">No families registered yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>CNIC</th>
                    <th>Area</th>
                    <th className="num">Members</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {families.map((family) => (
                    <tr key={family.cnic}>
                      <td>{family.name}</td>
                      <td className="mono">{maskCnic(family.cnic)}</td>
                      <td>{family.area}</td>
                      <td className="num">{family.members}</td>
                      <td>
                        <span className={`badge badge-${family.status}`}>{statusLabel(family.status)}</span>
                      </td>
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

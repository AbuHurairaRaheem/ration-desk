import { neon } from "@neondatabase/serverless";
import type { DeskData, Family, Item } from "./ration-desk";
import { AREAS, ITEMS } from "./ration-desk";

/**
 * Server-only database client (Level 2).
 * Do not import this from "use client" pages.
 * Connects only inside functions so builds/tests without DATABASE_URL do not fail.
 */
function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local (local) and Vercel Environment Variables.");
  }
  return neon(url);
}

function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

export async function loadDeskData(): Promise<DeskData> {
  const sql = getSql();

  const familiesRows = await sql`
    select name, cnic, phone, area, members, income, status
    from families
    order by created_at asc, cnic asc
  `;

  const stockRows = await sql`select item, quantity from stock`;

  const distRows = await sql`
    select cnic, to_char(date, 'YYYY-MM-DD') as date, month, slip, package_size, flour, rice, sugar, oil, daal
    from distributions
    order by id asc
  `;

  const slipRows = await sql`select next_slip from slip_counter where id = 1`;

  const stock = emptyStock();
  for (const row of stockRows as Array<{ item: string; quantity: number }>) {
    if ((ITEMS as readonly string[]).includes(row.item)) {
      stock[row.item as Item] = Number(row.quantity);
    }
  }

  const families: Family[] = (familiesRows as Array<any>).map((r) => ({
    name: String(r.name),
    cnic: String(r.cnic),
    phone: String(r.phone),
    area: String(r.area),
    members: Number(r.members),
    income: Number(r.income),
    status: r.status,
  }));

  const distributions = (distRows as Array<any>).map((r) => ({
    cnic: String(r.cnic),
    date: String(r.date),
    month: String(r.month),
    slip: String(r.slip),
    packageSize: (r.package_size === "Large" ? "Large" : "Small") as "Small" | "Large",
    items: {
      flour: Number(r.flour),
      rice: Number(r.rice),
      sugar: Number(r.sugar),
      oil: Number(r.oil),
      daal: Number(r.daal),
    } as Record<Item, number>,
  }));

  const nextSlip = slipRows.length > 0 ? Number((slipRows[0] as any).next_slip) : 1;

  // ensure stock has all items
  for (const item of ITEMS) {
    if (typeof stock[item] !== "number") stock[item] = 0;
  }
  // keep AREAS referenced to avoid unused import issues in some configs
  void AREAS;

  return { families, stock, distributions, nextSlip };
}

export async function saveDeskData(data: DeskData): Promise<void> {
  const sql = getSql();

  // Upsert families (simple approach: upsert each; no deletes needed per PDF scope)
  for (const f of data.families) {
    await sql`
      insert into families (cnic, name, phone, area, members, income, status)
      values (${f.cnic}, ${f.name}, ${f.phone}, ${f.area}, ${f.members}, ${f.income}, ${f.status})
      on conflict (cnic) do update set
        name = excluded.name,
        phone = excluded.phone,
        area = excluded.area,
        members = excluded.members,
        income = excluded.income,
        status = excluded.status
    `;
  }

  // Upsert stock
  for (const item of ITEMS) {
    const qty = data.stock[item] ?? 0;
    await sql`
      insert into stock (item, quantity) values (${item}, ${qty})
      on conflict (item) do update set quantity = excluded.quantity
    `;
  }

  // Insert distributions that don't exist yet
  for (const d of data.distributions) {
    await sql`
      insert into distributions (cnic, date, month, slip, package_size, flour, rice, sugar, oil, daal)
      values (${d.cnic}, ${d.date}, ${d.month}, ${d.slip}, ${d.packageSize}, ${d.items.flour}, ${d.items.rice}, ${d.items.sugar}, ${d.items.oil}, ${d.items.daal})
      on conflict (slip) do nothing
    `;
  }

  // Update slip counter
  await sql`
    insert into slip_counter (id, next_slip) values (1, ${data.nextSlip})
    on conflict (id) do update set next_slip = excluded.next_slip
  `;
}


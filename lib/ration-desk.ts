/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = {
  families: Family[];
  stock: Record<Item, number>;
  distributions: DistributionRecord[];
  nextSlip: number;
};

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

type PackageSize = "Small" | "Large";

type DistributionRecord = {
  cnic: string;
  date: string; // YYYY-MM-DD
  month: string; // YYYY-MM
  slip: string;
  packageSize: PackageSize;
  items: Record<Item, number>;
};

const CNIC_RE = /^\d{5}-\d{7}-\d{1}$/;
const PHONE_RE = /^03\d{9}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

const PACKAGE_SMALL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const PACKAGE_LARGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
// Low-stock threshold (lead decision): low when stock < Large-package amount for that item.
const LOW_STOCK_THRESHOLD: Record<Item, number> = { ...PACKAGE_LARGE };

function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function isWholeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && Number.isInteger(value);
}

function isArea(value: string): value is Area {
  return (AREAS as readonly string[]).includes(value);
}

function isItem(value: string): value is Item {
  return (ITEMS as readonly string[]).includes(value);
}

function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isValidMonth(value: string): boolean {
  if (!MONTH_RE.test(value)) return false;
  const [y, m] = value.split("-").map(Number);
  return y >= 1 && m >= 1 && m <= 12;
}

function monthOfDate(date: string): string {
  return date.slice(0, 7);
}

function cloneStock(stock: Record<Item, number>): Record<Item, number> {
  return { flour: stock.flour, rice: stock.rice, sugar: stock.sugar, oil: stock.oil, daal: stock.daal };
}

function cloneFamily(family: Family): Family {
  return { ...family };
}

function cloneDistribution(d: DistributionRecord): DistributionRecord {
  return { ...d, items: cloneStock(d.items) };
}

function normalizeSaved(saved?: DeskData): DeskData {
  const base: DeskData = {
    families: [],
    stock: emptyStock(),
    distributions: [],
    nextSlip: 1,
  };
  if (!saved || typeof saved !== "object") return base;

  const s = saved as Partial<DeskData>;
  const stock = emptyStock();
  if (s.stock && typeof s.stock === "object") {
    for (const item of ITEMS) {
      const v = (s.stock as Record<string, unknown>)[item];
      if (isWholeNumber(v) && v >= 0) stock[item] = v;
    }
  }

  const families: Family[] = Array.isArray(s.families)
    ? s.families
        .filter((f): f is Family => !!f && typeof f === "object")
        .map((f) => {
          const ff = f as Record<string, unknown>;
          return {
            name: String(ff.name ?? ""),
            cnic: String(ff.cnic ?? ""),
            phone: String(ff.phone ?? ""),
            area: String(ff.area ?? ""),
            members: typeof ff.members === "number" ? ff.members : Number(ff.members),
            income: typeof ff.income === "number" ? ff.income : Number(ff.income),
            status: (ff.status === "eligible" || ff.status === "review" || ff.status === "not_eligible")
              ? ff.status
              : "not_eligible",
          } as Family;
        })
    : [];

  const distributions: DistributionRecord[] = Array.isArray(s.distributions)
    ? s.distributions
        .filter((d): d is DistributionRecord => !!d && typeof d === "object")
        .map((d) => {
          const dd = d as DistributionRecord;
          const items = emptyStock();
          if (dd.items && typeof dd.items === "object") {
            for (const item of ITEMS) {
              const v = (dd.items as Record<string, unknown>)[item];
              if (isWholeNumber(v) && v >= 0) items[item] = v;
            }
          }
          return {
            cnic: String(dd.cnic ?? ""),
            date: String(dd.date ?? ""),
            month: String(dd.month ?? monthOfDate(String(dd.date ?? ""))),
            slip: String(dd.slip ?? ""),
            packageSize: dd.packageSize === "Large" ? "Large" : "Small",
            items,
          };
        })
    : [];

  const nextSlip = isWholeNumber(s.nextSlip) && s.nextSlip >= 1 ? s.nextSlip : (distributions.length + 1);

  return { families, stock, distributions, nextSlip };
}

function computeStatus(members: number, income: number): Status {
  const perPerson = income / members;
  if (perPerson <= 8000) return "eligible";
  if (perPerson <= 12000) return "review";
  return "not_eligible";
}

function packageForMembers(members: number): { size: PackageSize; items: Record<Item, number> } {
  if (members >= 5) return { size: "Large", items: cloneStock(PACKAGE_LARGE) };
  return { size: "Small", items: cloneStock(PACKAGE_SMALL) };
}

function formatSlip(n: number): string {
  return `SLIP-${String(n).padStart(4, "0")}`;
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const match = cnic.match(/^(\d{5})-(\d{7})-(\d{1})$/);
  if (!match) return cnic;
  return `${match[1]}-*******-${match[3]}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = normalizeSaved(saved);

  function getFamily(cnic: string): Family | undefined {
    const found = state.families.find((f) => f.cnic === cnic);
    return found ? cloneFamily(found) : undefined;
  }

  function registerFamily(input: FamilyInput): Result<{ status: Status }> {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const cnic = typeof input.cnic === "string" ? input.cnic.trim() : "";
    const phone = typeof input.phone === "string" ? input.phone.trim() : "";
    const area = typeof input.area === "string" ? input.area.trim() : "";
    const members = input.members;
    const income = input.income;

    if (!name) return { ok: false, error: "Head of family name is required" };
    if (!CNIC_RE.test(cnic)) {
      return { ok: false, error: "CNIC must be in the format 42101-1234567-1 (5 digits, dash, 7 digits, dash, 1 digit)" };
    }
    if (!PHONE_RE.test(phone)) {
      return { ok: false, error: "Phone must be 11 digits and start with 03 (e.g. 03001234567)" };
    }
    if (!isArea(area)) {
      return { ok: false, error: "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir" };
    }
    if (!isWholeNumber(members) || members < 1 || members > 20) {
      return { ok: false, error: "Family members must be a whole number from 1 to 20" };
    }
    if (!isWholeNumber(income) || income < 0) {
      return { ok: false, error: "Monthly income must be a whole number of rupees (0 or more)" };
    }
    if (state.families.some((f) => f.cnic === cnic)) {
      return { ok: false, error: "This CNIC is already registered" };
    }

    const status = computeStatus(members, income);
    const family: Family = { name, cnic, phone, area, members, income, status };
    state.families.push(family);
    return { ok: true, status };
  }

  function addStock(item: string, quantity: number): Result {
    if (!isItem(item)) {
      return { ok: false, error: "Item must be one of: flour, rice, sugar, oil, daal" };
    }
    if (!isWholeNumber(quantity) || quantity <= 0) {
      return { ok: false, error: "Quantity must be a whole number above 0" };
    }
    state.stock[item] += quantity;
    return { ok: true };
  }

  function getStock(): Record<Item, number> {
    return cloneStock(state.stock);
  }

  function getLowStockItems(): Item[] {
    return ITEMS.filter((item) => state.stock[item] < LOW_STOCK_THRESHOLD[item]);
  }

  function distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
    const cleanCnic = typeof cnic === "string" ? cnic.trim() : "";
    const cleanDate = typeof date === "string" ? date.trim() : "";

    if (!isValidDate(cleanDate)) {
      return { ok: false, error: "Date must be a valid date in YYYY-MM-DD format" };
    }

    const family = state.families.find((f) => f.cnic === cleanCnic);
    if (!family) {
      return { ok: false, error: "This CNIC is not registered" };
    }
    if (family.status !== "eligible") {
      if (family.status === "review") {
        return { ok: false, error: "This family is under review. A supervisor must check before ration is given" };
      }
      return { ok: false, error: "This family is not eligible for ration" };
    }

    const month = monthOfDate(cleanDate);
    const already = state.distributions.some((d) => d.cnic === cleanCnic && d.month === month);
    if (already) {
      return { ok: false, error: "This family has already received ration this month" };
    }

    const pkg = packageForMembers(family.members);
    for (const item of ITEMS) {
      if (state.stock[item] < pkg.items[item]) {
        return { ok: false, error: `Not enough stock for ${item}. Distribution refused and nothing was changed` };
      }
    }

    // All checks passed: deduct stock and record distribution.
    for (const item of ITEMS) {
      state.stock[item] -= pkg.items[item];
    }
    const slip = formatSlip(state.nextSlip);
    state.nextSlip += 1;
    state.distributions.push({
      cnic: family.cnic,
      date: cleanDate,
      month,
      slip,
      packageSize: pkg.size,
      items: cloneStock(pkg.items),
    });

    return { ok: true, slip, package: cloneStock(pkg.items) };
  }

  function getMonthlyReport(month: string): MonthlyReport {
    const cleanMonth = typeof month === "string" ? month.trim() : "";
    const byArea = {} as Record<Area, number>;
    for (const area of AREAS) byArea[area] = 0;
    const stockUsed = emptyStock();

    if (!isValidMonth(cleanMonth)) {
      // Spec defines YYYY-MM; invalid month returns an empty-shaped report.
      return { familiesServed: 0, byArea, stockUsed, notServed: [] };
    }

    const monthDists = state.distributions.filter((d) => d.month === cleanMonth);
    const servedCnics = new Set<string>();

    for (const d of monthDists) {
      servedCnics.add(d.cnic);
      const family = state.families.find((f) => f.cnic === d.cnic);
      if (family && isArea(family.area)) {
        byArea[family.area] += 1;
      }
      for (const item of ITEMS) {
        stockUsed[item] += d.items[item] || 0;
      }
    }

    const notServed = state.families
      .filter((f) => f.status === "eligible" && !servedCnics.has(f.cnic))
      .map((f) => f.cnic);

    return {
      familiesServed: monthDists.length,
      byArea,
      stockUsed,
      notServed,
    };
  }

  function getData(): DeskData {
    return {
      families: state.families.map(cloneFamily),
      stock: cloneStock(state.stock),
      distributions: state.distributions.map(cloneDistribution),
      nextSlip: state.nextSlip,
    };
  }

  return {
    registerFamily,
    getFamily,
    addStock,
    getStock,
    getLowStockItems,
    distribute,
    getMonthlyReport,
    getData,
  };
}

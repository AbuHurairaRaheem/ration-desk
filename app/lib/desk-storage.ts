import { createRationDesk, type DeskData, type RationDesk } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data-v1";

/**
 * Level 2: load from Neon DB via server API (shared across devices).
 * Falls back to localStorage if API/DB is unavailable (so local dev still works).
 */
export async function loadDesk(): Promise<RationDesk> {
  if (typeof window === "undefined") return createRationDesk();
  try {
    const res = await fetch("/api/desk", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load");
    const data = (await res.json()) as DeskData;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return createRationDesk(data);
  } catch {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createRationDesk();
      return createRationDesk(JSON.parse(raw) as DeskData);
    } catch {
      return createRationDesk();
    }
  }
}

export async function saveDesk(desk: RationDesk): Promise<void> {
  if (typeof window === "undefined") return;
  const data = desk.getData();
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  try {
    await fetch("/api/desk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    // keep local copy; server save failed
  }
}

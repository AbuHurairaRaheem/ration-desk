import { createRationDesk, type DeskData, type RationDesk } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data-v1";

export function loadDesk(): RationDesk {
  if (typeof window === "undefined") return createRationDesk();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createRationDesk();
    const parsed = JSON.parse(raw) as DeskData;
    return createRationDesk(parsed);
  } catch {
    return createRationDesk();
  }
}

export function saveDesk(desk: RationDesk): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
}

export function resetDeskStorage(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

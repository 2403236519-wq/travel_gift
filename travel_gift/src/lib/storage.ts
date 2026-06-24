import type { StoredData, Gift } from "@/types";

const STORAGE_KEY = "travel_gift_data";

function loadData(): StoredData {
  if (typeof window === "undefined")
    return { version: 1, history: [], bookmarks: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, history: [], bookmarks: [] };
    return JSON.parse(raw) as StoredData;
  } catch {
    return { version: 1, history: [], bookmarks: [] };
  }
}

function saveData(data: StoredData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getHistory(): Gift[] {
  return loadData().history;
}

export function addToHistory(gift: Gift): void {
  const data = loadData();
  data.history.unshift(gift);
  if (data.history.length > 20) data.history = data.history.slice(0, 20);
  saveData(data);
}

export function getBookmarks(): string[] {
  return loadData().bookmarks;
}

export function toggleBookmark(giftId: string): boolean {
  const data = loadData();
  const idx = data.bookmarks.indexOf(giftId);
  if (idx === -1) {
    data.bookmarks.push(giftId);
    saveData(data);
    return true;
  } else {
    data.bookmarks.splice(idx, 1);
    saveData(data);
    return false;
  }
}

export function isBookmarked(giftId: string): boolean {
  return loadData().bookmarks.includes(giftId);
}

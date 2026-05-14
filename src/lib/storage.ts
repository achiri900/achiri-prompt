// ============================================
// PromptForge — مدير التخزين المحلي (Local Storage)
// ============================================

import type { HistoryItem } from "@/types";

const STORAGE_KEY = "promptforge_history";
const MAX_HISTORY_ITEMS = 5;

/** استرجاع السجل من التخزين المحلي */
export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

/** إضافة عنصر جديد للسجل */
export function addToHistory(item: Omit<HistoryItem, "id" | "timestamp">): HistoryItem[] {
  const history = getHistory();
  const newItem: HistoryItem = {
    ...item,
    id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    timestamp: Date.now(),
  };

  // إزالة العناصر المكررة (نفس الإدخال والنوع)
  const filtered = history.filter(
    (h) => !(h.input === item.input && h.type === item.type)
  );

  const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // فشل التخزين (مثلاً quota exceeded)، نتجاهل
  }

  return updated;
}

/** مسح السجل بالكامل */
export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** حذف عنصر محدد */
export function removeHistoryItem(id: string): HistoryItem[] {
  const history = getHistory().filter((h) => h.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // ignore
  }
  return history;
}

// ============================================
// PromptForge — Zustand Store لإدارة حالة التوليد
// ============================================

import { create } from "zustand";
import type { PromptType, GenerationStatus, HistoryItem } from "@/types";
import { getHistory, addToHistory, clearHistory, removeHistoryItem } from "@/lib/storage";

interface PromptState {
  // حقل الإدخال
  input: string;
  setInput: (value: string) => void;

  // نوع البرومبت
  promptType: PromptType;
  setPromptType: (type: PromptType) => void;

  // النتيجة
  result: string;
  setResult: (value: string) => void;
  appendToResult: (chunk: string) => void;

  // الحالة
  status: GenerationStatus;
  setStatus: (status: GenerationStatus) => void;

  // الخطأ
  errorMessage: string;
  setError: (message: string) => void;
  clearError: () => void;

  // عداد إعادة المحاولة (rate limit)
  retryAfter: number;
  setRetryAfter: (seconds: number) => void;
  decrementRetry: () => void;

  // السجل
  history: HistoryItem[];
  loadHistory: () => void;
  saveToHistory: (input: string, result: string, type: PromptType) => void;
  removeFromHistory: (id: string) => void;
  clearAllHistory: () => void;

  // إعادة تعيين
  reset: () => void;
}

export const usePromptStore = create<PromptState>((set, get) => ({
  // حقل الإدخال
  input: "",
  setInput: (value) => set({ input: value }),

  // نوع البرومبت
  promptType: "text",
  setPromptType: (type) => set({ promptType: type }),

  // النتيجة
  result: "",
  setResult: (value) => set({ result: value }),
  appendToResult: (chunk) => set((state) => ({ result: state.result + chunk })),

  // الحالة
  status: "idle",
  setStatus: (status) => set({ status }),

  // الخطأ
  errorMessage: "",
  setError: (message) => set({ errorMessage: message, status: "error" }),
  clearError: () => set({ errorMessage: "", status: "idle" }),

  // عداد إعادة المحاولة
  retryAfter: 0,
  setRetryAfter: (seconds) => set({ retryAfter: seconds, status: "rate-limited" }),
  decrementRetry: () => {
    const current = get().retryAfter;
    if (current <= 1) {
      set({ retryAfter: 0, status: "idle", errorMessage: "" });
    } else {
      set({ retryAfter: current - 1 });
    }
  },

  // السجل
  history: [],
  loadHistory: () => set({ history: getHistory() }),
  saveToHistory: (input, result, type) => {
    const updated = addToHistory({ input, result, type });
    set({ history: updated });
  },
  removeFromHistory: (id) => {
    const updated = removeHistoryItem(id);
    set({ history: updated });
  },
  clearAllHistory: () => {
    clearHistory();
    set({ history: [] });
  },

  // إعادة تعيين
  reset: () =>
    set({
      input: "",
      result: "",
      status: "idle",
      errorMessage: "",
      retryAfter: 0,
    }),
}));

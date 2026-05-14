// ============================================
// PromptForge — تعريفات TypeScript
// ============================================

/** أنواع البرومبت المدعومة */
export type PromptType = "text" | "image" | "code" | "analysis";

/** خيارات توليد البرومبت */
export interface GenerateOptions {
  /** النص المدخل من المستخدم */
  input: string;
  /** نوع البرومبت المطلوب */
  type: PromptType;
  /** الحد الأقصى لطول الناتج بالرموز */
  maxTokens?: number;
}

/** نتيجة التوليد */
export interface GenerateResult {
  /** البرومبت المُنتج */
  prompt: string;
  /** النوع المستخدم */
  type: PromptType;
  /** الطابع الزمني */
  timestamp: number;
}

/** حالة التوليد */
export type GenerationStatus = "idle" | "loading" | "streaming" | "success" | "error" | "rate-limited";

/** خطأ API */
export interface ApiError {
  message: string;
  code?: string;
  retryAfter?: number;
}

/** عنصر محفوظ في السجل */
export interface HistoryItem {
  id: string;
  input: string;
  result: string;
  type: PromptType;
  timestamp: number;
}

/** تسميات أنواع البرومبت */
export const PROMPT_TYPE_LABELS: Record<PromptType, string> = {
  text: "نصي",
  image: "صورة",
  code: "كود",
  analysis: "تحليل",
};

/** أيقونات أنواع البرومبت */
export const PROMPT_TYPE_ICONS: Record<PromptType, string> = {
  text: "📝",
  image: "🖼️",
  code: "💻",
  analysis: "🔍",
};

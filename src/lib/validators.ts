// ============================================
// PromptForge — مدقق Zod للتحقق من المدخلات
// ============================================

import { z } from "zod";

/** أنواع البرومبت المدعومة */
const PROMPT_TYPES = ["text", "image", "code", "analysis"] as const;

/** مخطط التحقق من مدخلات التوليد */
export const generateInputSchema = z.object({
  input: z
    .string()
    .min(3, "يجب أن يحتوي النص على 3 أحرف على الأقل")
    .max(500, "الحد الأقصى للنص المدخل هو 500 حرف")
    .transform((val) => val.trim()),
  type: z.enum(PROMPT_TYPES, {
    message: "نوع البرومبت غير صالح",
  }),
  maxTokens: z
    .number()
    .int()
    .min(100)
    .max(4000)
    .default(2000)
    .optional(),
});

export type GenerateInput = z.infer<typeof generateInputSchema>;

/** مخطط تخزين عنصر السجل */
export const historyItemSchema = z.object({
  id: z.string(),
  input: z.string(),
  result: z.string(),
  type: z.enum(PROMPT_TYPES),
  timestamp: z.number(),
});

/** التحقق من نص الإدخال فقط (للعميل) */
export function validateInputText(text: string): { valid: boolean; error?: string } {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: "الرجاء إدخال نص لإنشاء البرومبت" };
  }
  if (trimmed.length < 3) {
    return { valid: false, error: "يجب أن يحتوي النص على 3 أحرف على الأقل" };
  }
  if (trimmed.length > 500) {
    return { valid: false, error: "الحد الأقصى 500 حرف" };
  }
  return { valid: true };
}

/** التحقق الكامل من المدخلات */
export function validateGenerateInput(data: unknown) {
  return generateInputSchema.safeParse(data);
}

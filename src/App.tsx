// ============================================
// PromptForge — المكون الرئيسي للتطبيق
// ============================================

import { useCallback, useEffect, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePromptStore } from "@/store/usePromptStore";
import { validateInputText } from "@/lib/validators";
import { generatePrompt, simulateGeneration } from "@/lib/api";
import type { ApiError } from "@/types";

// استيراد المكونات
import Header from "@/components/Header";
import HeroTitle from "@/components/HeroTitle";

// تحميل كسول للمكونات الثقيلة
const BackgroundParticles = lazy(() => import("@/components/BackgroundParticles"));
const PromptInput = lazy(() => import("@/components/PromptInput"));
const PromptOutput = lazy(() => import("@/components/PromptOutput"));
const ErrorMessage = lazy(() => import("@/components/ErrorMessage"));
const LoadingSpinner = lazy(() => import("@/components/LoadingSpinner"));

/** الحصول على مفتاح API من متغير البيئة */
function getApiKey(): string | null {
  const key = import.meta.env.VITE_OPENAI_API_KEY;
  if (!key || key === "sk-your-api-key-here") return null;
  return key;
}

export default function App() {
  const input = usePromptStore((s) => s.input);
  const promptType = usePromptStore((s) => s.promptType);
  const status = usePromptStore((s) => s.status);
  const setStatus = usePromptStore((s) => s.setStatus);
  const setResult = usePromptStore((s) => s.setResult);
  const appendToResult = usePromptStore((s) => s.appendToResult);
  const setError = usePromptStore((s) => s.setError);
  const setRetryAfter = usePromptStore((s) => s.setRetryAfter);
  const saveToHistory = usePromptStore((s) => s.saveToHistory);
  const reset = usePromptStore((s) => s.reset);

  const apiKey = getApiKey();

  /** دالة التوليد الرئيسية */
  const handleGenerate = useCallback(async () => {
    const { valid } = validateInputText(input);
    if (!valid) return;

    // إعادة تعيين النتيجة السابقة
    setResult("");
    setStatus("loading");

    try {
      const hasApiKey = !!apiKey;

      if (hasApiKey) {
        // استخدام API حقيقي مع streaming
        setStatus("streaming");
        const finalResult = await generatePrompt(
          { input: input.trim(), type: promptType },
          apiKey!,
          (chunk) => appendToResult(chunk)
        );

        setStatus("success");
        saveToHistory(input.trim(), finalResult, promptType);
      } else {
        // وضع المحاكاة
        setStatus("streaming");
        const finalResult = await simulateGeneration(
          { input: input.trim(), type: promptType },
          (chunk) => appendToResult(chunk)
        );

        setStatus("success");
        saveToHistory(input.trim(), finalResult, promptType);
      }
    } catch (err: unknown) {
      const apiError = err as ApiError;

      if (apiError?.retryAfter) {
        setRetryAfter(apiError.retryAfter);
        setError(apiError.message || "تم تجاوز الحد المسموح من الطلبات");
      } else if (apiError?.message) {
        setError(apiError.message);
      } else {
        setError("حدث خطأ غير متوقع. الرجاء المحاولة مرة أخرى.");
      }
    }
  }, [
    input,
    promptType,
    apiKey,
    setResult,
    setStatus,
    appendToResult,
    setError,
    setRetryAfter,
    saveToHistory,
  ]);

  // عرض API key warning عند الحاجة
  useEffect(() => {
    if (!apiKey) {
      console.info(
        "%c💡 PromptForge %c| %cيعمل في وضع المحاكاة. أضف VITE_OPENAI_API_KEY إلى .env لاستخدام OpenAI فعلياً.",
        "color: #dba825; font-weight: bold;",
        "",
        "color: #888;"
      );
    }
  }, [apiKey]);

  const showOutput =
    status === "streaming" || status === "success" || status === "error" || status === "rate-limited";

  return (
    <div className="relative min-h-screen bg-onyx-950 text-onyx-100 overflow-hidden">
      {/* خلفية الشبكة */}
      <div className="fixed inset-0 bg-grid z-0" aria-hidden="true" />

      {/* تأثير توهج في الأعلى */}
      <div
        className="fixed top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-gold-400/3 blur-[120px] pointer-events-none z-0"
        aria-hidden="true"
      />

      {/* الجسيمات (تحميل كسول) */}
      <Suspense fallback={null}>
        <BackgroundParticles />
      </Suspense>

      {/* الشريط العلوي */}
      <Header />

      {/* المحتوى الرئيسي */}
      <main className="relative z-10 px-4 pt-32 pb-20">
        {/* العنوان */}
        <HeroTitle />

        {/* حقل الإدخال */}
        <div className="mt-10">
          <Suspense
            fallback={
              <div className="flex justify-center py-8">
                <LoadingSpinner size="sm" label="جارٍ التحميل..." />
              </div>
            }
          >
            <PromptInput onGenerate={handleGenerate} />
          </Suspense>
        </div>

        {/* رسالة الخطأ */}
        <AnimatePresence>
          {(status === "error" || status === "rate-limited") && (
            <Suspense fallback={null}>
              <ErrorMessage onRetry={handleGenerate} />
            </Suspense>
          )}
        </AnimatePresence>

        {/* منطقة العرض */}
        {showOutput && (
          <Suspense
            fallback={
              <div className="flex justify-center py-8">
                <LoadingSpinner size="sm" />
              </div>
            }
          >
            <PromptOutput />
          </Suspense>
        )}
      </main>

      {/* تذييل */}
      <footer className="relative z-10 border-t border-gold-400/5 py-8 text-center">
        <p className="text-xs text-onyx-600">
          © {new Date().getFullYear()}{" "}
          <span className="text-gradient-gold font-semibold">PromptForge</span>
          {" — "}
          {apiKey ? (
            <span className="text-green-600/70">متصل بـ GPT-4o</span>
          ) : (
            <span className="text-onyx-600">وضع المحاكاة</span>
          )}
        </p>
      </footer>

      {/* زر إعادة التعيين العائم */}
      <AnimatePresence>
        {status === "success" && (
          <motion.button
            onClick={reset}
            className="fixed bottom-8 right-8 z-20 rounded-full border border-gold-400/20 bg-onyx-900/90 backdrop-blur-sm p-3 text-gold-400 shadow-lg shadow-black/30 transition-all hover:border-gold-400/50 hover:bg-onyx-800/90 hover:shadow-gold-500/10"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="إنشاء برومبت جديد"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

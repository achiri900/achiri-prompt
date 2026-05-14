// ============================================
// PromptForge — رسالة خطأ مع زر إعادة المحاولة
// ============================================

import { memo, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { usePromptStore } from "@/store/usePromptStore";

interface ErrorMessageProps {
  onRetry: () => void;
}

const ErrorMessage = memo(function ErrorMessage({ onRetry }: ErrorMessageProps) {
  const errorMessage = usePromptStore((s) => s.errorMessage);
  const status = usePromptStore((s) => s.status);
  const retryAfter = usePromptStore((s) => s.retryAfter);
  const decrementRetry = usePromptStore((s) => s.decrementRetry);
  const clearError = usePromptStore((s) => s.clearError);

  // عداد تنازلي لحالة rate limit
  useEffect(() => {
    if (status !== "rate-limited" || retryAfter <= 0) return;
    const interval = setInterval(() => {
      decrementRetry();
    }, 1000);
    return () => clearInterval(interval);
  }, [status, retryAfter, decrementRetry]);

  const handleRetry = useCallback(() => {
    if (status === "rate-limited" && retryAfter > 0) return;
    clearError();
    onRetry();
  }, [status, retryAfter, clearError, onRetry]);

  if (status !== "error" && status !== "rate-limited") return null;

  const isRateLimited = status === "rate-limited";

  return (
    <motion.div
      className="mt-8 w-full max-w-3xl mx-auto"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      <div className="rounded-2xl border border-red-500/15 bg-red-500/5 backdrop-blur-sm p-6">
        <div className="flex items-start gap-4">
          {/* أيقونة */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
            {isRateLimited ? (
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            ) : (
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" />
                <path d="M15 9l-6 6M9 9l6 6" />
              </svg>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-red-300">
              {isRateLimited ? "تجاوز الحد المسموح" : "حدث خطأ"}
            </h3>
            <p className="mt-1 text-sm text-red-400/70">{errorMessage}</p>

            {isRateLimited && retryAfter > 0 && (
              <p className="mt-2 text-sm text-onyx-400">
                يمكنك المحاولة مرة أخرى بعد{" "}
                <span className="font-mono font-bold text-gold-400">{retryAfter}</span>{" "}
                ثانية
              </p>
            )}
          </div>

          {/* زر إعادة المحاولة */}
          <button
            onClick={handleRetry}
            disabled={isRateLimited && retryAfter > 0}
            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
              isRateLimited && retryAfter > 0
                ? "cursor-not-allowed bg-onyx-800 text-onyx-600"
                : "bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300"
            }`}
            aria-label="إعادة المحاولة"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    </motion.div>
  );
});

export default ErrorMessage;

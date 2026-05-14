// ============================================
// PromptForze — منطقة عرض البرومبت الناتج مع النسخ
// ============================================

import { memo, useCallback, useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePromptStore } from "@/store/usePromptStore";
import type { HistoryItem } from "@/types";
import { PROMPT_TYPE_ICONS, PROMPT_TYPE_LABELS } from "@/types";

/** استخراج عنوان من محتوى البرومبت */
function extractTitle(content: string): string {
  const match = content.match(/^#+\s*(.+?)(?:\n|$)/);
  return match ? match[1].replace(/[*_#]/g, "").trim() : "برومبت مولد";
}

const PromptOutput = memo(function PromptOutput() {
  const result = usePromptStore((s) => s.result);
  const status = usePromptStore((s) => s.status);
  const errorMessage = usePromptStore((s) => s.errorMessage);
  const history = usePromptStore((s) => s.history);
  const loadHistory = usePromptStore((s) => s.loadHistory);
  const removeFromHistory = usePromptStore((s) => s.removeFromHistory);
  const clearAllHistory = usePromptStore((s) => s.clearAllHistory);

  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"result" | "history">("result");
  const outputRef = useRef<HTMLDivElement>(null);

  // تحميل السجل عند أول عرض
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // التمرير التلقائي أثناء التدفق
  useEffect(() => {
    if (status === "streaming" && outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [result, status]);

  // نسخ النص
  const handleCopy = useCallback(async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback للنسخ
      const textarea = document.createElement("textarea");
      textarea.value = result;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [result]);

  const title = useMemo(() => (result ? extractTitle(result) : ""), [result]);

  // عرض حالة التحميل
  if (status === "loading") {
    return (
      <motion.div
        className="mt-8 w-full max-w-3xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="rounded-2xl border border-gold-400/10 bg-onyx-900/60 backdrop-blur-sm p-8">
          <div className="flex items-center justify-center gap-3">
            <div className="h-2 w-2 rounded-full bg-gold-400 animate-pulse" />
            <div className="h-2 w-2 rounded-full bg-gold-400 animate-pulse [animation-delay:200ms]" />
            <div className="h-2 w-2 rounded-full bg-gold-400 animate-pulse [animation-delay:400ms]" />
          </div>
          <p className="mt-4 text-center text-sm text-onyx-400">يتم إنشاء البرومبت...</p>
        </div>
      </motion.div>
    );
  }

  // عرض الخطأ
  if (status === "error" && errorMessage) {
    return (
      <motion.div
        className="mt-8 w-full max-w-3xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-xl">⚠️</span>
            <div>
              <h3 className="font-semibold text-red-400">حدث خطأ</h3>
              <p className="mt-1 text-sm text-red-300/80">{errorMessage}</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // لا شيء للعرض
  if (!result && history.length === 0) return null;

  return (
    <motion.div
      className="mt-8 w-full max-w-3xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* أزرار التبويب */}
      <div className="flex items-center gap-1 mb-4" role="tablist">
        <button
          onClick={() => setActiveTab("result")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "result"
              ? "bg-gold-400/10 text-gold-300"
              : "text-onyx-500 hover:text-onyx-300"
          }`}
          role="tab"
          aria-selected={activeTab === "result"}
          disabled={!result}
        >
          النتيجة
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "history"
              ? "bg-gold-400/10 text-gold-300"
              : "text-onyx-500 hover:text-onyx-300"
          }`}
          role="tab"
          aria-selected={activeTab === "history"}
        >
          السجل ({history.length})
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "result" && result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="rounded-2xl border border-gold-400/15 bg-onyx-900/80 backdrop-blur-sm overflow-hidden">
              {/* شريط العنوان */}
              <div className="flex items-center justify-between border-b border-gold-400/10 px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gold-400/80">{PROMPT_TYPE_ICONS.text}</span>
                  <h3 className="text-sm font-semibold text-onyx-200 truncate max-w-[300px]">
                    {title}
                  </h3>
                  {status === "streaming" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/10 px-2 py-0.5 text-[10px] font-medium text-gold-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold-400 animate-pulse" />
                      مباشر
                    </span>
                  )}
                </div>

                <button
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    copied
                      ? "bg-green-500/10 text-green-400"
                      : "bg-onyx-800 text-onyx-400 hover:bg-onyx-700 hover:text-onyx-200"
                  }`}
                  aria-label={copied ? "تم النسخ" : "نسخ البرومبت"}
                >
                  {copied ? (
                    <>
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      تم النسخ
                    </>
                  ) : (
                    <>
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <rect x="9" y="9" width="13" height="13" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      نسخ
                    </>
                  )}
                </button>
              </div>

              {/* محتوى البرومبت */}
              <div
                ref={outputRef}
                className="max-h-[500px] overflow-y-auto p-5"
              >
                <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-onyx-200">
                  <code>{result}</code>
                  {status === "streaming" && <span className="cursor-blink" />}
                </pre>
              </div>

              {/* تذييل */}
              <div className="border-t border-gold-400/10 px-5 py-2.5 flex items-center justify-between text-xs text-onyx-600">
                <span>تم التوليد باستخدام PromptForge</span>
                <span>{result.length.toLocaleString("ar")} حرف</span>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "history" && (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {history.length === 0 ? (
              <div className="rounded-2xl border border-gold-400/10 bg-onyx-900/60 p-8 text-center">
                <span className="text-4xl">📭</span>
                <p className="mt-3 text-sm text-onyx-500">لا توجد برومبتات محفوظة بعد</p>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item: HistoryItem) => (
                  <HistoryCard
                    key={item.id}
                    item={item}
                    onRemove={removeFromHistory}
                  />
                ))}
                <button
                  onClick={clearAllHistory}
                  className="w-full rounded-xl border border-red-500/10 bg-red-500/5 py-2.5 text-xs font-medium text-red-400/70 transition-colors hover:bg-red-500/10 hover:text-red-400"
                >
                  مسح السجل بالكامل
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

/** بطاقة عنصر في السجل */
const HistoryCard = memo(function HistoryCard({
  item,
  onRemove,
}: {
  item: HistoryItem;
  onRemove: (id: string) => void;
}) {
  const timeAgo = useMemo(() => {
    const diff = Date.now() - item.timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "الآن";
    if (minutes < 60) return `قبل ${minutes} د`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `قبل ${hours} س`;
    return `قبل ${Math.floor(hours / 24)} يوم`;
  }, [item.timestamp]);

  const preview = item.result.slice(0, 120).replace(/\n/g, " ");

  return (
    <div className="rounded-xl border border-gold-400/10 bg-onyx-900/60 p-4 transition-colors hover:border-gold-400/20">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span>{PROMPT_TYPE_ICONS[item.type]}</span>
            <span className="text-xs text-onyx-500">{timeAgo}</span>
            <span className="rounded-full bg-gold-400/10 px-2 py-0.5 text-[10px] text-gold-400">
              {PROMPT_TYPE_LABELS[item.type]}
            </span>
          </div>
          <p className="text-sm font-medium text-onyx-300 truncate">{item.input}</p>
          <p className="mt-1 text-xs text-onyx-600 truncate">{preview}...</p>
        </div>
        <button
          onClick={() => onRemove(item.id)}
          className="shrink-0 rounded-lg p-1.5 text-onyx-600 transition-colors hover:bg-red-500/10 hover:text-red-400"
          aria-label="حذف من السجل"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14" />
          </svg>
        </button>
      </div>
    </div>
  );
});

export default PromptOutput;

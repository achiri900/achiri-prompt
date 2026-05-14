// ============================================
// PromptForge — حقل إدخال البرومبت الفاخر
// ============================================

import { memo, useCallback, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import type { PromptType } from "@/types";
import { PROMPT_TYPE_LABELS, PROMPT_TYPE_ICONS } from "@/types";
import { usePromptStore } from "@/store/usePromptStore";
import { validateInputText } from "@/lib/validators";

const PROMPT_TYPES: PromptType[] = ["text", "image", "code", "analysis"];

interface PromptInputProps {
  onGenerate: () => void;
}

const PromptInput = memo(function PromptInput({ onGenerate }: PromptInputProps) {
  const input = usePromptStore((s) => s.input);
  const setInput = usePromptStore((s) => s.setInput);
  const promptType = usePromptStore((s) => s.promptType);
  const setPromptType = usePromptStore((s) => s.setPromptType);
  const status = usePromptStore((s) => s.status);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isLoading = status === "loading" || status === "streaming";
  const charCount = input.length;
  const maxChars = 500;
  const isNearLimit = charCount > maxChars * 0.8;
  const isOverLimit = charCount > maxChars;

  // تعديل ارتفاع textarea تلقائياً
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  // اختصار لوحة المفاتيح Ctrl+Enter للتوليد
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        const { valid } = validateInputText(input);
        if (valid && !isLoading) {
          onGenerate();
        }
      }
    },
    [input, isLoading, onGenerate]
  );

  const handleGenerateClick = useCallback(() => {
    const { valid } = validateInputText(input);
    if (valid && !isLoading) {
      onGenerate();
    }
  }, [input, isLoading, onGenerate]);

  const { valid, error } = validateInputText(input);

  return (
    <motion.div
      className="w-full max-w-3xl mx-auto space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* محدد نوع البرومبت */}
      <div className="flex flex-wrap gap-2 justify-center" role="radiogroup" aria-label="نوع البرومبت">
        {PROMPT_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => !isLoading && setPromptType(type)}
            disabled={isLoading}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
              promptType === type
                ? "border-gold-400/60 bg-gold-400/10 text-gold-300 shadow-[0_0_15px_rgba(219,168,37,0.15)]"
                : "border-transparent bg-onyx-800/50 text-onyx-400 hover:bg-onyx-800 hover:text-onyx-200"
            } ${isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            role="radio"
            aria-checked={promptType === type}
            aria-label={PROMPT_TYPE_LABELS[type]}
          >
            <span className="text-base">{PROMPT_TYPE_ICONS[type]}</span>
            <span className="hidden sm:inline">{PROMPT_TYPE_LABELS[type]}</span>
          </button>
        ))}
      </div>

      {/* حقل الإدخال */}
      <div className="relative group">
        {/* تأثير التوهج الخارجي */}
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-gold-400/20 via-gold-300/10 to-gold-500/20 opacity-0 blur transition-opacity duration-500 group-focus-within:opacity-100" />

        <div className="relative rounded-2xl border border-gold-400/20 bg-onyx-900/80 backdrop-blur-sm transition-all duration-300 group-focus-within:border-gold-400/50 group-focus-within:shadow-[0_0_25px_rgba(219,168,37,0.15)]">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="اكتب فكرتك هنا... (مثال: مقال عن الذكاء الاصطناعي، شعار لشركة ناشئة، دالة TypeScript للتحقق من البريد الإلكتروني)"
            disabled={isLoading}
            rows={3}
            maxLength={maxChars + 50}
            className="w-full resize-none bg-transparent px-5 py-4 text-base text-onyx-100 placeholder:text-onyx-500 focus:outline-none disabled:opacity-60"
            aria-label="أدخل النص المراد تحويله إلى برومبت احترافي"
            aria-describedby="char-count"
            aria-invalid={input.length > 0 && !valid}
          />

          {/* شريط سفلي: عدد الأحرف + زر التوليد */}
          <div className="flex items-center justify-between px-4 pb-4">
            <div className="flex items-center gap-3">
              <span
                id="char-count"
                className={`text-xs font-mono transition-colors ${
                  isOverLimit
                    ? "text-red-400"
                    : isNearLimit
                      ? "text-gold-400"
                      : "text-onyx-500"
                }`}
              >
                {charCount}/{maxChars}
              </span>

              {input.length > 0 && !valid && (
                <span className="text-xs text-gold-400 animate-fade-in-up">{error}</span>
              )}
            </div>

            <motion.button
              onClick={handleGenerateClick}
              disabled={!input.trim() || !valid || isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold tracking-wide transition-all duration-200 ${
                !input.trim() || !valid || isLoading
                  ? "cursor-not-allowed bg-onyx-800 text-onyx-500"
                  : "btn-gold text-onyx-950 shadow-lg shadow-gold-500/20 hover:shadow-gold-500/30"
              }`}
              aria-label="توليد البرومبت"
            >
              {isLoading ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                      className="opacity-30"
                    />
                    <path
                      d="M12 2a10 10 0 0 1 10 10"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>جارٍ التوليد...</span>
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                  <span>توليد البرومبت</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* تلميح اختصار لوحة المفاتيح */}
      <p className="text-center text-xs text-onyx-600">
        <kbd className="rounded-md border border-onyx-700 bg-onyx-800 px-1.5 py-0.5 font-mono text-onyx-400">Ctrl</kbd>
        {" + "}
        <kbd className="rounded-md border border-onyx-700 bg-onyx-800 px-1.5 py-0.5 font-mono text-onyx-400">Enter</kbd>
        {" للتوليد السريع"}
      </p>
    </motion.div>
  );
});

export default PromptInput;

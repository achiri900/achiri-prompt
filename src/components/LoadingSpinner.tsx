// ============================================
// PromptForge — مؤشر التحميل الذهبي
// ============================================

import { memo } from "react";
import { motion } from "framer-motion";

interface LoadingSpinnerProps {
  /** نص توضيحي يظهر أسفل المؤشر */
  label?: string;
  /** حجم المؤشر */
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-16 w-16",
} as const;

const ringSizeMap = {
  sm: "h-8 w-8 border-2",
  md: "h-12 w-12 border-[3px]",
  lg: "h-16 w-16 border-4",
} as const;

const LoadingSpinner = memo(function LoadingSpinner({
  label = "جارٍ إنشاء البرومبت...",
  size = "md",
}: LoadingSpinnerProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-8"
      role="status"
      aria-label={label}
    >
      <div className={`relative ${sizeMap[size]}`}>
        {/* الحلقة الخارجية */}
        <motion.div
          className={`${ringSizeMap[size]} rounded-full border-onyx-800 border-t-gold-400`}
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "linear",
          }}
        />
        {/* نقطة مركزية متوهجة */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className="h-1.5 w-1.5 rounded-full bg-gold-400"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.7, 1, 0.7],
            }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              ease: "easeInOut",
            }}
          />
        </div>
      </div>

      {label && (
        <motion.p
          className="text-sm text-onyx-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {label}
        </motion.p>
      )}
    </div>
  );
});

export default LoadingSpinner;

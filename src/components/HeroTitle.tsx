// ============================================
// PromptForge — العنوان الرئيسي الضخم
// ============================================

import { memo } from "react";
import { motion } from "framer-motion";

const HeroTitle = memo(function HeroTitle() {
  return (
    <motion.div
      className="text-center space-y-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      {/* شارة صغيرة */}
      <motion.div
        className="inline-flex items-center gap-2 rounded-full border border-gold-400/15 bg-gold-400/5 px-4 py-1.5"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-400" />
        </span>
        <span className="text-xs font-medium text-gold-400/80">
          الإصدار 1.0 — مُشغّل بـ GPT-4o
        </span>
      </motion.div>

      {/* العنوان الرئيسي */}
      <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold leading-tight tracking-tight">
        <span className="text-white">حوّل </span>
        <span className="text-gradient-gold">فكرتك</span>
        <br />
        <span className="text-white">إلى </span>
        <span className="text-gradient-gold">برومبت احترافي</span>
      </h1>

      {/* الوصف */}
      <motion.p
        className="mx-auto max-w-2xl text-base sm:text-lg text-onyx-400 leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        اكتب فكرتك بكلمات بسيطة، ودع PromptForge يحولها إلى برومبت منظم وعالي
        الجودة جاهز للاستخدام الفوري مع أي نموذج ذكاء اصطناعي. دقة، إبداع،
        واحترافية في كل مرة.
      </motion.p>

      {/* خط فاصل زخرفي */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <div className="h-px w-12 bg-gradient-to-r from-transparent to-gold-400/30" />
        <div className="h-1.5 w-1.5 rotate-45 bg-gold-400/50" />
        <div className="h-px w-12 bg-gradient-to-l from-transparent to-gold-400/30" />
      </div>
    </motion.div>
  );
});

export default HeroTitle;

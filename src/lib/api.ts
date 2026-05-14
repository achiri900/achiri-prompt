// ============================================
// PromptForge — خدمة الاتصال بواجهة OpenAI API
// ============================================

import type { GenerateOptions, ApiError, PromptType } from "@/types";

/** بناء نظام البرومبت الداخلي الذي يحوّل الكلمات المفتاحية إلى برومبت احترافي */
function buildSystemPrompt(type: PromptType): string {
  const baseInstructions = `أنت خبير محترف في كتابة البرومبتات (Prompt Engineer) لجميع أنواع نماذج الذكاء الاصطناعي. مهمتك: تحويل إدخال المستخدم البسيط (كلمات مفتاحية أو وصف قصير) إلى برومبت احترافي كامل ومُحسّن يتبع أفضل الممارسات.`;

  const typeGuides: Record<PromptType, string> = {
    text: `
نوع البرومبت: **نصي (Text Generation)**
قم بإنشاء برومبت لتوليد النصوص يشمل:
1. **الدور (Role)**: حدد الشخصية أو الخبير الذي يجب أن يتقمصه النموذج.
2. **السياق (Context)**: اذكر الخلفية والمعلومات المطلوبة.
3. **المهمة (Task)**: صف بوضوح ما يجب إنتاجه.
4. **التنسيق (Format)**: حدد هيكل المخرجات المطلوب.
5. **النبرة (Tone)**: حدد الأسلوب المطلوب (رسمي، ودود، تقني...).
6. **القيود (Constraints)**: اذكر أي حدود أو محظورات.`,
    image: `
نوع البرومبت: **صورة (Image Generation)**
قم بإنشاء برومبت لتوليد الصور يشمل:
1. **الموضوع الرئيسي (Subject)**: وصف دقيق للموضوع.
2. **النمط الفني (Art Style)**: حدد الأسلوب (واقعي، كرتوني، سينمائي...).
3. **الإضاءة والألوان (Lighting & Colors)**: وصف الإضاءة ولوحة الألوان.
4. **التكوين (Composition)**: زاوية الكاميرا، التأطير، العمق.
5. **التفاصيل التقنية (Technical Details)**: جودة، دقة، نسبة العرض.
6. **المراجع (References)**: أسماء فنانين أو حركات فنية إن لزم.`,
    code: `
نوع البرومبت: **كود (Code Generation)**
قم بإنشاء برومبت لتوليد الأكواد يشمل:
1. **لغة البرمجة (Language)**: حدد اللغة والمكدس التقني.
2. **الهدف (Objective)**: وصف دقيق لما يجب أن يفعله الكود.
3. **المتطلبات (Requirements)**: تبعيات، إصدارات، معايير.
4. **الهيكل (Structure)**: تنظيم الملفات والدوال.
5. **معايير الجودة (Quality Standards)**: الاختبارات، الأداء، الأمان.
6. **قيود (Constraints)**: أي حدود تقنية أو تنسيقية.`,
    analysis: `
نوع البرومبت: **تحليل (Analysis)**
قم بإنشاء برومبت لتحليل البيانات أو النصوص يشمل:
1. **الهدف التحليلي (Analytical Goal)**: ما الذي يجب اكتشافه أو فهمه.
2. **البيانات (Data)**: وصف البيانات المتاحة أو المطلوبة.
3. **المنهجية (Methodology)**: خطوات التحليل المطلوبة.
4. **المقاييس (Metrics)**: المؤشرات والمعايير المستخدمة.
5. **المخرجات (Outputs)**: شكل النتائج المطلوبة (جداول، رسوم...).
6. **التوصيات (Recommendations)**: هل يجب اقتراح إجراءات مستقبلية.`,
  };

  return `${baseInstructions}

${typeGuides[type]}

**قواعد مهمة:**
- البرومبت الناتج يجب أن يكون جاهزاً للاستخدام الفوري.
- استخدم لغة {{LANG}} في البرومبت الناتج.
- ضع البرومبت بين علامتي تنصيص ثلاثيتين (###) للفصل الواضح.
- أضف عنواناً قصيراً في البداية.
- لا تضف تفسيرات إضافية خارج البرومبت.`;
}

/** بناء رسالة المستخدم المرسلة للنموذج */
function buildUserMessage(input: string, type: PromptType): string {
  const typeLabel =
    type === "text"
      ? "نصي"
      : type === "image"
        ? "صورة"
        : type === "code"
          ? "كود"
          : "تحليل";

  return `المدخل: "${input}"
نوع البرومبت المطلوب: ${typeLabel}

الرجاء إنشاء برومبت احترافي بناءً على هذا المدخل.`;
}

/** استدعاء OpenAI API */
export async function generatePrompt(
  options: GenerateOptions,
  apiKey: string,
  onChunk?: (chunk: string) => void
): Promise<string> {
  const { input, type, maxTokens = 2000 } = options;

  const systemPrompt = buildSystemPrompt(type).replace("{{LANG}}", "العربية");
  const userMessage = buildUserMessage(input, type);

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: import.meta.env.VITE_OPENAI_MODEL || "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
      stream: !!onChunk,
    }),
  });

  // معالجة الأخطاء
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const apiError: ApiError = {
      message: errorData.error?.message || `خطأ في الخادم (${response.status})`,
      code: errorData.error?.code,
    };

    if (response.status === 429) {
      apiError.message = "تم تجاوز الحد المسموح من الطلبات";
      apiError.retryAfter = 30;
      throw apiError;
    }

    if (response.status === 401) {
      apiError.message = "مفتاح API غير صالح. الرجاء التحقق من المفتاح.";
      throw apiError;
    }

    throw apiError;
  }

  // وضع التدفق (Streaming)
  if (onChunk && response.body) {
    return handleStreamingResponse(response.body, onChunk);
  }

  // وضع الاستجابة الكاملة
  const data = await response.json();
  const content: string = data.choices?.[0]?.message?.content || "";

  if (!content.trim()) {
    throw { message: "لم يتم إنشاء أي محتوى. الرجاء المحاولة مرة أخرى." } satisfies ApiError;
  }

  return content;
}

/** معالجة الاستجابة المتدفقة */
async function handleStreamingResponse(
  body: ReadableStream<Uint8Array>,
  onChunk: (chunk: string) => void
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let fullContent = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value, { stream: true });
      const lines = text.split("\n").filter((line) => line.startsWith("data: "));

      for (const line of lines) {
        const jsonStr = line.replace("data: ", "").trim();
        if (jsonStr === "[DONE]") continue;

        try {
          const parsed = JSON.parse(jsonStr);
          const content: string | undefined = parsed.choices?.[0]?.delta?.content;
          if (content) {
            fullContent += content;
            onChunk(content);
          }
        } catch {
          // تجاهل الأسطر غير القابلة للتحليل
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  if (!fullContent.trim()) {
    throw { message: "لم يتم إنشاء أي محتوى. الرجاء المحاولة مرة أخرى." } satisfies ApiError;
  }

  return fullContent;
}

/** وضع المحاكاة - للاستخدام عند عدم توفر مفتاح API */
export async function simulateGeneration(
  options: GenerateOptions,
  onChunk?: (chunk: string) => void
): Promise<string> {
  const { input, type } = options;

  const templates: Record<PromptType, string> = {
    text: `# 🎯 برومبت احترافي: ${input}

---

### 👤 الدور (Role)
تخيل أنك [خبير/متخصص] في مجال ${input}، بخبرة تمتد لأكثر من 10 سنوات. أنت معروف بدقتك وإبداعك وقدرتك على تقديم محتوى استثنائي يلبي احتياجات الجمهور المستهدف.

### 📋 السياق (Context)
${input} هو مجال يتطلب [معرفة عميقة / إبداعاً / دقة تقنية]. الهدف من هذا البرومبت هو الحصول على [محتوى / تحليل / إرشادات] عالية الجودة يمكن استخدامها في [مشروع / بحث / تطبيق] احترافي.

### 🎯 المهمة (Task)
قم بإنشاء محتوى شامل ومفصل حول "${input}" يتضمن:
1. مقدمة جذابة توضح أهمية الموضوع
2. شرح مفصل للمفاهيم الأساسية
3. أمثلة عملية وتطبيقات واقعية
4. نصائح وإرشادات قابلة للتنفيذ
5. خاتمة تلخص النقاط الرئيسية

### 📐 التنسيق (Format)
- استخدم Markdown للتنظيم
- عناوين فرعية واضحة (H2, H3)
- نقاط تعداد للمعلومات الهامة
- جداول للمقارنات إن لزم الأمر

### 🎭 النبرة (Tone)
- [احترافية / ودودة / أكاديمية / تحفيزية]
- لغة واضحة ومباشرة
- تجنب المصطلحات المعقدة بدون شرح

### ⚠️ القيود (Constraints)
- لا تذكر معلومات غير مؤكدة
- تجنب الانحياز والآراء الشخصية
- التزم بالأخلاقيات المهنية`,

    image: `# 🎨 برومبت احترافي لتوليد صورة: ${input}

---

### 🖼️ الموضوع الرئيسي (Subject)
صورة [فوتوغرافية / رقمية] عالية الجودة تصور ${input} بتفاصيل استثنائية ووضوح مذهل. يظهر في المشهد [وصف العناصر الرئيسية] بتكوين متقن وإضاءة سينمائية.

### 🎨 النمط الفني (Art Style)
- **الأسلوب**: [واقعي فائق / سينمائي / فني تجريدي / نمط أنمي]
- **الحركة الفنية**: [معاصرة / كلاسيكية / مستقبلية]
- **مستوى التفاصيل**: فائق الدقة (Hyper-detailed)

### 💡 الإضاءة والألوان (Lighting & Colors)
- **الإضاءة الرئيسية**: [ذهبية دافئة / زرقاء باردة / طبيعية / دراماتيكية]
- **لوحة الألوان**: [ألوان دافئة / أحادية اللون / ألوان متباينة]
- **التأثيرات**: [توهج ناعم / ظلال عميقة / إبرازات]

### 📷 التكوين (Composition)
- **الزاوية**: [أمامية / جانبية / من أعلى / بزاوية 45 درجة]
- **التأطير**: [واسع / متوسط / قريب جداً (Macro)]
- **نسبة العرض إلى الارتفاع**: 16:9
- **عمق الميدان**: [ضحل / عميق]

### 🔧 التفاصيل التقنية (Technical Details)
- **الدقة**: 8K Ultra HD
- **النمط**: [تصوير فوتوغرافي / رسم رقمي / 3D Render]
- **جودة**: احترافية، مناسبة للطباعة
- **مراجع فنية**: [أسماء فنانين أو أساليب مرجعية]`,

    code: `# 💻 برومبت احترافي لتوليد كود: ${input}

---

### 🔤 اللغة والمكدس التقني (Language & Stack)
- **اللغة الرئيسية**: [TypeScript / Python / Rust / ...]
- **الإطار**: [React / Next.js / FastAPI / ...]
- **أدوات مساعدة**: [Tailwind CSS / Prisma / ...]
- **إصدار اللغة**: [آخر إصدار مستقر]

### 🎯 الهدف (Objective)
قم بكتابة كود [كامل / موديول / دالة] لتنفيذ "${input}" وفق أفضل الممارسات والمعايير المهنية. يجب أن يكون الكود:
- جاهزاً للإنتاج (Production-ready)
- قابلاً للصيانة والتوسع
- موثقاً بشكل جيد

### 📋 المتطلبات الوظيفية (Functional Requirements)
1. [المتطلب الأول مع وصف دقيق]
2. [المتطلب الثاني مع وصف دقيق]
3. [المتطلب الثالث مع حالات الحافة]

### 🏗️ هيكل الكود (Code Structure)
\`\`\`
project/
├── src/
│   ├── components/    # المكونات
│   ├── lib/           # الدوال المساعدة
│   ├── types/         # تعريفات TypeScript
│   └── index.ts       # نقطة الدخول
\`\`\`

### ✅ معايير الجودة (Quality Standards)
- تغطية اختبارات لا تقل عن 80%
- تعقيد زمني مناسب
- معالجة جميع حالات الخطأ
- توثيق JSDoc/Typedoc
- التوافق مع معايير [ESLint / Prettier]

### 🚫 القيود (Constraints)
- لا تستخدم مكتبات خارجية إلا عند الضرورة
- لا تعتمد على deprecated APIs
- حجم الحزمة النهائي أقل من [X] KB`,

    analysis: `# 🔍 برومبت تحليلي احترافي: ${input}

---

### 🎯 الهدف التحليلي (Analytical Goal)
تحليل "${input}" بعمق لفهم [الأنماط / الاتجاهات / العلاقات / الأسباب] الكامنة وتقديم رؤى قابلة للتنفيذ. يهدف هذا التحليل إلى [اتخاذ قرار / فهم الظاهرة / التنبؤ بالاتجاهات].

### 📊 البيانات (Data)
- **المصدر**: [وصف مصدر البيانات]
- **النطاق الزمني**: [من - إلى]
- **المتغيرات الرئيسية**: [قائمة المتغيرات]
- **حجم العينة**: [العدد / الحجم]

### 🔬 المنهجية (Methodology)
1. **التحليل الوصفي**: تلخيص الإحصائيات الأساسية
2. **التحليل الاستكشافي**: اكتشاف الأنماط والعلاقات
3. **التحليل الاستدلالي**: اختبار الفرضيات
4. **النمذجة**: [الانحدار / التصنيف / التجميع] إن لزم

### 📏 المقاييس (Metrics)
- المتوسط، الوسيط، الانحراف المعياري
- معامل الارتباط
- مستوى الدلالة الإحصائية (p-value)
- مقاييس الأداء للنماذج

### 📋 المخرجات (Outputs)
1. ملخص تنفيذي (Executive Summary)
2. تحليل مفصل مع رسوم بيانية
3. جدول النتائج الرئيسية
4. [توقعات / تصنيفات / شرائح]
5. توصيات قابلة للتنفيذ

### 💡 التوصيات (Recommendations)
- تقديم 3-5 توصيات عملية
- ترتيب التوصيات حسب الأولوية
- تحديد المخاطر والتحديات المحتملة`,
  };

  const fullContent = templates[type] || templates.text;

  if (onChunk) {
    // محاكاة التدفق
    const words = fullContent.split("");
    for (let i = 0; i < words.length; i += 3) {
      await new Promise((resolve) => setTimeout(resolve, 15));
      onChunk(words.slice(i, i + 3).join(""));
    }
  } else {
    // محاكاة تأخير طفيف
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }

  return fullContent;
}

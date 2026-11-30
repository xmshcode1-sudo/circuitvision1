# CircuitVision

منصة عربية لتعلّم **الدوائر الكهربائية 1 و2** و**التصميم المنطقي** و**تحليل الإشارات والنظم** بالشرح المرئي، والمحاكاة، وفيديوهات الدروس، ونادي مشاريع (Beyond Theory).

## البنية
- ملفات HTML/JS ثابتة في الجذر (لا يوجد build)، والخادم في `middleware.js` (Vercel).
- الحسابات والاشتراكات والنادي على **Supabase**؛ الإعدادات العامة في `config.js`.
- فيديوهات الدروس `c1-*.mp4` مع ترجمة عربية `*.ar.vtt` (الشاشة بالإنجليزية والترجمة العربية اختيارية).

## التشغيل من الصفر
1. أنشئ مشروع Supabase، ثم شغّل بالترتيب في SQL Editor: `supabase/schema.sql` ثم `supabase/access.sql` (بدّل `OWNER_EMAIL_HERE` ببريد المالك).
2. فعّل Authentication → Email، وفعّل **Leaked password protection** (Authentication → Providers → Email).
3. ضع `SUPABASE_URL` و`SUPABASE_ANON_KEY` في `config.js` (المفتاح public بطبيعته؛ الحماية بـ RLS).
4. على Vercel أضف متغيرات البيئة: `GEMINI_API_KEY`، وللدفع `MOYASAR_SECRET_KEY` و`MOYASAR_WEBHOOK_SECRET` و`SUPABASE_SERVICE_ROLE_KEY`.
5. انشر على Vercel.

## الأمان
- كل دوال `admin_*` و`owner_*` تتحقق من الصلاحية داخلها، والاستدعاء عبر الـ API مغلق على `anon` ومحصور بالمسجّلين.
- لا تضع أي مفتاح سري (`sk_…` أو service role) في المستودع.

## صوت الشرح (AI)
الفيديوهات يُضاف لها صوت عربي يقرأ الترجمة `*.ar.vtt` بنفس توقيتها: من تبويب **Actions → Narrate videos (AI voice) → Run workflow** (سكربت `tools/voice/narrate.py`، صوت Edge العصبي، يُدمج الصوت في ملف الـmp4 ويُرفع تلقائياً على دفعات). اختيار الصوت: `ar-SA-HamedNeural` (رجل) أو `ar-SA-ZariyahNeural` (امرأة).

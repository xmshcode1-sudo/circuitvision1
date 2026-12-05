// Welcome e-mail for every new CircuitVision account (called by the DB trigger on profiles insert, see supabase/access.sql).
// Needs two function secrets: RESEND_API_KEY and WELCOME_FROM (e.g. "CircuitVision <hello@yourdomain.com>", a domain verified in Resend).
// Without them it does nothing. Safe to expose without a JWT: it only e-mails the account's OWN address, once, within 15 minutes of sign-up.
import { createClient } from "jsr:@supabase/supabase-js@2";

const SUBJECT = "⚡ أهلًا بك في CircuitVision | نطمح أن نطوّر تجربتك الهندسية";

const ASKS = [
  "ما أكثر شيء أعجبك في المنصة؟",
  "ما الذي ترى أنه يحتاج إلى تحسين؟",
  "ما الأقسام أو الأدوات التي تتمنى إضافتها؟",
  "هل واجهت أي مشكلة أثناء الاستخدام؟",
];

const TEXT = `السلام عليكم ورحمة الله وبركاته،

سعداء جدًا بانضمامك إلى CircuitVision، ونشكرك على زيارتك وتجربة منصتنا!

أطلقنا CircuitVision بهدف تقديم تجربة تعليمية مختلفة لطلاب الهندسة الكهربائية، تجمع بين الفهم النظري والتطبيق العملي والمحاكاة، لنقرّب المفاهيم الهندسية من الواقع.

وجودك معنا يعني لنا الكثير، ونتمنى أن تكون المنصة إضافة حقيقية لرحلتك الأكاديمية.

لكن نحتاج مشاركتك معنا!

ندعوك لزيارة قسم الاقتراحات (Suggestions) داخل المنصة ومشاركتنا رأيك:

${ASKS.map((a) => "* " + a).join("\n")}

نحن نؤمن أن CircuitVision ليست مجرد منصة نقدمها للطلاب، بل تجربة نطمح إلى تطويرها بمشاركة الطلاب أنفسهم.

جرّب، تعلّم، وشاركنا رأيك. فاقتراحك قد يصنع فرقًا!

شكرًا لكونك جزءًا من بداية CircuitVision.

مع خالص التقدير،
فريق CircuitVision ⚡
`;

const P = "margin:0 0 16px;font-size:16px;line-height:1.9;color:#1e293b";
const HTML = `<!doctype html><html lang="ar" dir="rtl"><body style="margin:0;padding:0;background:#f1f5f9">
<div style="max-width:600px;margin:0 auto;padding:24px 12px">
<div style="background:#0b1220;border-radius:14px 14px 0 0;padding:22px 24px;text-align:center">
<span style="font-family:Arial,sans-serif;font-size:24px;font-weight:700;color:#38bdf8;letter-spacing:.5px">⚡ CircuitVision</span>
</div>
<div style="background:#ffffff;border-radius:0 0 14px 14px;padding:28px 26px;font-family:Tahoma,Arial,sans-serif;direction:rtl;text-align:right">
<p style="${P}">السلام عليكم ورحمة الله وبركاته،</p>
<p style="${P}">سعداء جدًا بانضمامك إلى <b>CircuitVision</b>، ونشكرك على زيارتك وتجربة منصتنا!</p>
<p style="${P}">أطلقنا CircuitVision بهدف تقديم تجربة تعليمية مختلفة لطلاب الهندسة الكهربائية، تجمع بين الفهم النظري والتطبيق العملي والمحاكاة، لنقرّب المفاهيم الهندسية من الواقع.</p>
<p style="${P}">وجودك معنا يعني لنا الكثير، ونتمنى أن تكون المنصة إضافة حقيقية لرحلتك الأكاديمية.</p>
<p style="${P}"><b>لكن نحتاج مشاركتك معنا!</b></p>
<p style="${P}">ندعوك لزيارة قسم الاقتراحات (Suggestions) داخل المنصة ومشاركتنا رأيك:</p>
<ul style="margin:0 0 16px;padding:0 22px 0 0;font-size:16px;line-height:1.9;color:#1e293b">${ASKS.map((a) => `<li>${a}</li>`).join("")}</ul>
<p style="${P}">نحن نؤمن أن CircuitVision ليست مجرد منصة نقدمها للطلاب، بل تجربة نطمح إلى تطويرها بمشاركة الطلاب أنفسهم.</p>
<p style="${P}"><b>جرّب، تعلّم، وشاركنا رأيك. فاقتراحك قد يصنع فرقًا!</b></p>
<p style="${P}">شكرًا لكونك جزءًا من بداية CircuitVision.</p>
<p style="margin:24px 0 0;font-size:16px;line-height:1.9;color:#1e293b">مع خالص التقدير،<br><b>فريق CircuitVision ⚡</b></p>
</div></div></body></html>`;

const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let id = "";
  try { id = String((await req.json()).id || ""); } catch { /* bad body */ }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return json({ error: "bad id" }, 400);

  const key = Deno.env.get("RESEND_API_KEY"), from = Deno.env.get("WELCOME_FROM");
  if (!key || !from) return json({ sent: false, reason: "not configured" });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: u, error: ue } = await db.auth.admin.getUserById(id);
  const email = u?.user?.email;
  if (ue || !email) return json({ sent: false, reason: "no user" }, 404);
  if (Date.now() - new Date(u.user.created_at).getTime() > 15 * 60 * 1000) return json({ sent: false, reason: "not new" });

  // claim it first so two calls can never send twice
  const { data: claim } = await db.from("profiles").update({ welcome_sent_at: new Date().toISOString() }).eq("id", id).is("welcome_sent_at", null).select("id");
  if (!claim || !claim.length) return json({ sent: false, reason: "already sent" });

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [email], subject: SUBJECT, html: HTML, text: TEXT }),
  });
  if (!r.ok) {
    await db.from("profiles").update({ welcome_sent_at: null }).eq("id", id);
    console.error("resend failed", r.status, (await r.text()).slice(0, 300));
    return json({ sent: false, reason: "provider error" }, 502);
  }
  return json({ sent: true });
});

// Uploads every *.mp4 in the repo root to the public Supabase Storage bucket "videos" (created by supabase/access.sql / videos bucket migration).
// Usage (on your own machine, where Supabase is reachable):
//   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=... node tools/upload-videos.mjs
// Safe to re-run: existing files are overwritten (upsert). Then set VIDEO_BASE in config.js and `git rm *.mp4`.
import { readdirSync, readFileSync, statSync } from "node:fs";
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"); process.exit(1); }
const files = readdirSync(".").filter(f => f.endsWith(".mp4"));
let ok = 0, bad = 0;
for (const f of files) {
  const size = statSync(f).size;
  if (size > 50 * 1024 * 1024) { console.error("skip (over 50MB free-plan limit):", f); bad++; continue; }
  const r = await fetch(`${url}/storage/v1/object/videos/${encodeURIComponent(f)}`, {
    method: "POST", headers: { Authorization: "Bearer " + key, apikey: key, "Content-Type": "video/mp4", "x-upsert": "true", "Cache-Control": "max-age=31536000" }, body: readFileSync(f) });
  if (r.ok) { ok++; console.log("ok", f); } else { bad++; console.error("FAIL", f, r.status, await r.text()); }
}
console.log(`${ok} uploaded, ${bad} failed of ${files.length}`);
console.log("Next: VIDEO_BASE = " + url + "/storage/v1/object/public/videos/");

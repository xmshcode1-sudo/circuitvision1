"""CircuitVision — render the MATLAB lesson videos (ml-*.mp4) in the design of the lab videos: ml-explain-studio.html drawn by ml-explain.js
   from matlab-data.js (the code, what it printed, what it drew), English on screen, Arabic in ml-*.ar.vtt, silent.
   python3 -I tools/videos/ml-explain-render.py [ids or prefixes …]      e.g. ml-c2-   or   ml-intro-1
   Also updates ss-video-durations.js (durations and the list of videos with an Arabic subtitle track)."""
import sys, os, json, asyncio, subprocess, base64, math, time, io, re
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORT = int(os.environ.get("PORT", 8768))
URL = "http://localhost:%d/tools/videos/ml-explain-studio.html" % PORT
FPS = 30

def vtt_time(t): return "%02d:%02d:%06.3f" % (int(t // 3600), int(t % 3600 // 60), t % 60)
def chunks(text, n=80):
    parts = [p.strip() for p in re.split(r"(?<=[.،؛:!؟])\s+", text) if p.strip()]; out, cur = [], ""
    for p in parts:
        if len(cur) + len(p) + 1 <= n or not cur: cur = (cur + " " + p).strip()
        else: out.append(cur); cur = p
        while len(cur) > n * 1.6:
            cut = cur.rfind(" ", 0, n); cut = cut if cut > 20 else n; out.append(cur[:cut].strip()); cur = cur[cut:].strip()
    if cur: out.append(cur)
    return out or [text]
def write_vtt(path, subs):
    L = ["WEBVTT", ""]; k = 0
    for a, b, txt in subs:
        cs = chunks(txt); tot = sum(len(c) for c in cs) or 1; u = a
        for c in cs:
            w = (b - a) * len(c) / tot; k += 1; L += [str(k), vtt_time(u) + " --> " + vtt_time(u + w - 0.04), c, ""]; u += w
    open(path, "w", encoding="utf8").write("\n".join(L))

async def render(pg, cdp, vid):
    info = await pg.evaluate("(id) => EX.info(id)", vid); total = info["dur"]; n = int(math.ceil(total * FPS))
    miss = await pg.evaluate("(id) => EX.missingOf(id)", vid)
    if miss:
        os.makedirs("/tmp/missing", exist_ok=True); open("/tmp/missing/" + vid + ".json", "w", encoding="utf8").write(json.dumps(miss, ensure_ascii=False, indent=0))
        print(vid, "SKIPPED:", len(miss), "texts without English", flush=True); return None
    mp4 = os.path.join(ROOT, vid + ".mp4"); silent = mp4 + ".v.mp4"
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p", silent], stdin=subprocess.PIPE)
    last = None; shots = 0; thumb_t = info["scenes"][1][0] + 5
    for k in range(n):
        t = k / FPS; r = await pg.evaluate("([id, t]) => EX.frame(id, t)", [vid, t])
        if r["busy"] or last is None:
            last = base64.b64decode((await cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 90, "optimizeForSpeed": True}))["data"]); shots += 1
        ff.stdin.write(last)
        if abs(t - thumb_t) < 0.5 / FPS: Image.open(io.BytesIO(last)).convert("RGB").resize((960, 540)).save(mp4[:-4] + ".jpg", quality=82)
    ff.stdin.close(); ff.wait()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-c:v", "copy", "-an", "-movflags", "+faststart", mp4], check=True)
    os.remove(silent); write_vtt(mp4[:-4] + ".ar.vtt", info["subs"])
    return total, shots, n

def update_durations(durs):
    pth = os.path.join(ROOT, "ss-video-durations.js"); txt = open(pth, encoding="utf8").read()
    old = json.loads(txt[txt.index("var D = ") + 8:txt.index("; var L")]); subs0 = json.loads(txt[txt.index("var A = ") + 8:txt.index("; window.CV.videoAr")])
    old.update({k: "%d:%02d" % (int(round(v)) // 60, int(round(v)) % 60) for k, v in durs.items()}); subs = sorted(set(subs0) | set(durs))
    open(pth, "w", encoding="utf8").write("/* Durations of the lesson videos, and the videos that are in English with an Arabic subtitle track (written by tools/videos/lesson-render.py). */\n(function () { var D = " + json.dumps(old, sort_keys=True) + "; var L = window.CV && window.CV.lessons; window.CV = window.CV || {}; window.CV.videoDur = D; if (L) for (var k in D) if (L[k]) L[k].videoDur = D[k]; var A = " + json.dumps(subs) + "; window.CV.videoAr = A; })();\n")

async def main(args):
    srv = subprocess.Popen(["python3", "-m", "http.server", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    durs = {}
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(channel="chrome", args=["--no-sandbox"]); pg = await b.new_page(viewport={"width": 1920, "height": 1080}); cdp = await pg.context.new_cdp_session(pg)
            errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
            await pg.goto(URL, wait_until="load"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(300)
            for vid in await pg.evaluate("EX.list()"):
                if args and not any(vid == a or vid.startswith(a) for a in args): continue
                t0 = time.time(); r = await render(pg, cdp, vid)
                if r: durs[vid] = r[0]; print(vid, "%.0fs" % r[0], "%d/%d frames" % (r[1], r[2]), "%.0fs" % (time.time() - t0), flush=True); update_durations({vid: r[0]})
            if errs: print("errors:", errs[:6])
            await b.close()
    finally: srv.kill()
asyncio.run(main([a for a in sys.argv[1:] if not a.startswith("--")]))

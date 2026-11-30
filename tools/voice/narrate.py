#!/usr/bin/env python3
"""Add an Arabic AI narration track to the lesson videos.

For every X.mp4 that has an X.ar.vtt next to it, the script reads the subtitle cues,
turns each cue into speech (Microsoft Edge neural voice through the `edge-tts` package),
places every sentence at its cue's start time, and muxes one audio track into the video
(video stream is copied, nothing is re-encoded). The .vtt stays as the optional subtitle.

Run it where the internet is open (GitHub Actions: .github/workflows/narrate-videos.yml):
    pip install edge-tts numpy && apt-get install ffmpeg
    python3 tools/voice/narrate.py --glob 'c1-power-*' --limit 5

Useful switches:
    --dry-text     print what the voice would read (after maths/units are turned into words); no audio, no network
    --engine dummy beeps instead of speech: tests the timing and muxing without any service
    --replace      also redo videos that already carry some other audio track
Idempotent: a video already tagged "AI narration <voice>" is skipped, so reruns only do what is left.
"""
import argparse, asyncio, fnmatch, hashlib, os, re, subprocess, sys, tempfile, wave
from pathlib import Path

SR = 24000            # sample rate of the narration track (edge-tts mp3 is 24 kHz mono)
MAX_STRETCH = 2.0     # the video may be slowed down up to this much (per sentence) so the voice never has to rush
GAP = 0.08            # minimum silence between two sentences (s)
TAG = "AI narration"

# ───────────────────────── text → something an Arabic voice can say ─────────────────────────
LETTERS = dict(zip("abcdefghijklmnopqrstuvwxyz", "إيه بي سي دي إي إف جي إتش آي جيه كيه إل إم إن أو بي كيو آر إس تي يو في دبليو إكس واي زد".split(" ")))
LETTERS["p"] = "بي"
GREEK = {"α": "ألفا", "β": "بيتا", "γ": "غاما", "δ": "دلتا", "Δ": "دلتا", "ε": "إبسيلون", "θ": "ثيتا", "λ": "لامدا",
         "μ": "ميو", "µ": "ميو", "π": "باي", "Π": "باي", "ρ": "رو", "σ": "سيغما", "Σ": "سيغما", "τ": "تاو", "φ": "فاي",
         "Φ": "فاي", "ψ": "بساي", "ω": "أوميغا", "Ω": "أوم"}
SUBS = dict(zip("₀₁₂₃₄₅₆₇₈₉", "0123456789"))
SUPS = dict(zip("⁰¹²³⁴⁵⁶⁷⁸⁹", "0123456789"))
SUBLET = {"ₛ": "s", "ₒ": "o", "ₓ": "x", "ₐ": "a", "ⱼ": "j", "ᵢ": "i", "ₖ": "k", "ₙ": "n", "ₘ": "m", "ₗ": "l"}
SYMBOLS = [
    ("≤", " أقل من أو يساوي "), ("≥", " أكبر من أو يساوي "), ("≠", " لا يساوي "), ("≈", " تقريبًا "), ("≡", " يكافئ "),
    ("⊕", " إكس أور "), ("∞", " ما لا نهاية "), ("∠", " زاوية "), ("°", " درجة "), ("%", " بالمئة "), ("√", " جذر "),
    ("∫", " تكامل "), ("Σ", " مجموع "), ("Π", " حاصل ضرب "), ("∥", " على التوازي مع "), ("±", " زائد أو ناقص "),
    ("∓", " ناقص أو زائد "), ("÷", " على "), ("×", " ضرب "), ("·", " ضرب "), ("*", " ضرب "), ("½", " نصف "), ("¼", " ربع "), ("¾", " ثلاثة أرباع "), ("⅓", " ثلث "), ("⅛", " ثُمن "), ("⇔", " يكافئ "), ("●", " "), ("△", " دلتا "), ("&", " و "), ("@", " عند "), ("″", " "), ("𝒫", " بي "), ("ᵥ", "v"), ("Ē", "إي"),
    ("⁻", " ناقص "), ("⁺", " زائد "), ("′", " برايم "), ("'", " برايم "),
    ("→", " "), ("←", " "), ("↔", " "), ("⇒", " "), ("⇐", " "), ("▲", " "), ("▼", " "), ("⎓", " "), ("«", " "), ("»", " "),
    ("…", ", "), ("~", " تقريبًا "), ("|", " "), ("\\", " "), ("{", " "), ("}", " "), ("[", " "), ("]", " "),
    ("(", " "), (")", " "), ("<", " أقل من "), (">", " أكبر من "), ("=", " يساوي "), ("+", " زائد "), ("−", " ناقص "),
    ("—", ", "), ("–", ", "), ("^", " أس "), ("_", " "), ("̄", " "),
]
UNIT_PRE = {"k": "كيلو", "M": "ميغا", "m": "ميلي", "µ": "ميكرو", "μ": "ميكرو", "n": "نانو", "p": "بيكو"}
UNITS = {"Hz": "هرتز", "Ω": "أوم", "V": "فولت", "A": "أمبير", "W": "واط", "F": "فاراد", "H": "هنري", "S": "سيمنز", "s": "ثانية"}
UNIT_RE = re.compile(r"(?<![A-Za-z])(\d+(?:\.\d+)?)\s?(?:(k|M|m|µ|μ|n|p)?(Hz|Ω|V|A|W|F|H|S|s))(?![A-Za-z])")
WORDS = {"matlab": "ماتلاب", "simulink": "سيمولينك", "led": "إل إي دي", "fft": "إف إف تي", "rms": "آر إم إس", "rad": "راديان",
         "krad": "كيلو راديان", "sin": "جا", "cos": "جتا", "tan": "ظا", "sinc": "سينك", "exp": "إكسبوننشال", "log": "لوغ",
         "ln": "إل إن", "th": "ثيفنن", "eq": "المكافئة", "in": "الدخل", "out": "الخرج", "sc": "القصر", "oc": "المفتوحة",
         "vpp": "في بي بي", "vcc": "في سي سي", "gnd": "جراوند", "com": "كوم", "nand": "ناند", "nor": "نور", "xor": "إكس أور",
         "and": "أند", "not": "نوت", "or": "أور", "mux": "ماكس", "bcd": "بي سي دي", "sop": "إس أو بي", "pos": "بي أو إس",
         "master": "ماستر", "slave": "سليف", "fluke": "فلوك", "peaktech": "بيك تك", "gray": "غراي", "moore": "مور", "mealy": "ميلي",
         "lti": "إل تي آي", "conv": "كونف", "plot": "بلوت", "abs": "أبسوليوت", "db": "ديسيبل", "ch": "قناة", "kva": "كيلو فولت أمبير",
         "clk": "كلوك", "clr": "كلير", "pre": "بري", "roc": "آر أو سي", "zoh": "زد أو إتش", "dtft": "دي تي إف تي"}


def spell(tok: str) -> str:
    return " ".join(LETTERS[p.lower()] if p.isalpha() else p for p in re.findall(r"[A-Za-z]|\d+", tok))


def latin_token(m: "re.Match") -> str:
    tok = m.group(0)
    low = tok.lower()
    if low in WORDS:
        return " " + WORDS[low] + " "
    # letters+digits like CH1, SW1, z21, j40, Vs2 : split off the trailing digits
    mm = re.fullmatch(r"([A-Za-z]+)(\d+)", tok)
    if mm and mm.group(1).lower() in WORDS:
        return f" {WORDS[mm.group(1).lower()]} {mm.group(2)} "
    if len(re.sub(r"\d", "", tok)) <= 4 or tok.isupper() or re.fullmatch(r"[A-Z][a-z]{0,2}\d*", tok):
        return " " + spell(tok) + " "
    return " " + tok + " "      # a real English word (techniques, filter…): leave it to the voice


def normalize(text: str) -> str:
    t = text.replace("‏", "").replace("‎", "")
    t = re.sub(r"<[^>]+>", "", t)                                   # vtt tags
    for k, v in SUBS.items(): t = t.replace(k, " " + v)
    t = t.replace("⁻¹", " أس سالب واحد ").replace("²", " تربيع ").replace("³", " تكعيب ")
    for k, v in SUPS.items(): t = t.replace(k, " أس " + v)
    for k, v in SUBLET.items(): t = t.replace(k, v)
    t = UNIT_RE.sub(lambda m: f"{m.group(1)} {UNIT_PRE.get(m.group(2) or '', '')} {UNITS[m.group(3)]} ".replace("  ", " "), t)
    t = re.sub(r"(?<=[0-9A-Za-z\)\]])\s*-\s*(?=[0-9A-Za-z\(])", " ناقص ", t)   # minus between operands, not hyphens in words
    t = re.sub(r"(?<=[0-9A-Za-z\)\]])\s*/\s*(?=[0-9A-Za-z\(])", " على ", t)
    t = re.sub(r"\s*/\s*", " على ", t)
    for k, v in GREEK.items(): t = t.replace(k, " " + v + " ")
    for k, v in SYMBOLS: t = t.replace(k, v)
    t = re.sub(r"[A-Za-z][A-Za-z0-9]*", latin_token, t)
    t = re.sub(r"\s+([،,.؟?!:؛])", r"\1", t)
    return re.sub(r"\s+", " ", t).strip()


# ───────────────────────── vtt ─────────────────────────
def ts(s: str) -> float:
    p = s.replace(",", ".").split(":")
    p = [float(x) for x in p]
    return sum(v * 60 ** i for i, v in enumerate(reversed(p)))


def read_vtt(path: Path):
    cues = []
    for block in re.split(r"\n\s*\n", path.read_text(encoding="utf-8").replace("\r", "")):
        lines = [l for l in block.split("\n") if l.strip()]
        for i, l in enumerate(lines):
            m = re.match(r"\s*([\d:.,]+)\s*-->\s*([\d:.,]+)", l)
            if m:
                txt = " ".join(lines[i + 1:]).strip()
                if txt:
                    cues.append((ts(m.group(1)), ts(m.group(2)), txt))
                break
    return cues


# ───────────────────────── audio ─────────────────────────
def run(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, **kw)


def probe(path: Path):
    """→ (duration seconds, title of the first audio stream or None if the video has no audio)"""
    d = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]).stdout)
    a = run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index:stream_tags=handler_name", "-of", "csv=p=0", str(path)]).stdout.decode().strip()
    return d, (None if not a else a.split(",", 1)[-1] if "," in a else "")


def decode(path: str, tempo: float):
    import numpy as np
    af = [f"atempo={tempo:.4f}"] if tempo > 1.01 else []
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-af", ",".join(af)] if af else []) + ["-ar", str(SR), "-ac", "1", "-f", "s16le", "-"]
    return np.frombuffer(run(cmd).stdout, dtype=np.int16).astype(np.float32) / 32768.0


async def tts_edge(text: str, voice: str, rate: str, out: str):
    import edge_tts
    last = None
    for attempt in range(5):
        try:
            await edge_tts.Communicate(text, voice, rate=rate).save(out)
            if os.path.getsize(out) > 500:
                return
        except Exception as e:                       # network hiccup / throttling: back off and retry
            last = e
        await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"edge-tts failed for {text[:40]!r}: {last}")


def tts_dummy(text: str, out: str):
    import numpy as np
    n = int(SR * max(0.6, 0.065 * len(text)))
    t = np.arange(n) / SR
    wav = (0.2 * np.sin(2 * np.pi * 330 * t) * np.minimum(1, np.minimum(t, t[::-1]) * 20) * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(wav.tobytes())


async def synth_all(texts, args, cache: Path):
    sem = asyncio.Semaphore(args.jobs)
    files = []

    async def one(txt):
        key = hashlib.sha1(f"{args.engine}|{args.voice}|{args.rate}|{txt}".encode()).hexdigest()[:20]
        f = cache / (key + (".wav" if args.engine == "dummy" else ".mp3"))
        if not f.exists():
            async with sem:
                if args.engine == "dummy": tts_dummy(txt, str(f))
                else: await tts_edge(txt, args.voice, args.rate, str(f))
        return str(f)

    return await asyncio.gather(*[one(t) for t in texts])


def build_timeline(cues, durs, total):
    """The voice keeps its natural speed; the VIDEO is slowed down where a sentence needs more room than its slot.
    Returns per cue (orig_start, new_start, stretch) and the new total length."""
    tl = []
    t_new = cues[0][0] if cues else 0.0                  # lead-in before the first sentence is untouched
    for i, (st, _en, _t) in enumerate(cues):
        nxt = cues[i + 1][0] if i + 1 < len(cues) else total
        slot = max(0.2, nxt - st)
        f = min(MAX_STRETCH, max(1.0, (durs[i] + GAP) / slot))
        tl.append((st, t_new, f))
        t_new += slot * f
    return tl, t_new


def build_track(cues, files, total, retime=True):
    import numpy as np
    raws = [decode(f, 1.0) for f in files]
    durs = [len(r) / SR for r in raws]
    if retime:
        tl, new_total = build_timeline(cues, durs, total)
    else:
        tl, new_total = [(c[0], c[0], 1.0) for c in cues], total
    track = np.zeros(int(new_total * SR) + SR, dtype=np.float32)
    cursor, stats, new_cues = 0.0, {"stretched": 0, "late": 0, "max_stretch": 1.0, "max_late": 0.0}, []
    for i, ((st, ns, f), raw, dur) in enumerate(zip(tl, raws, durs)):
        start = max(ns, cursor)
        stats["late"] += start > ns + 0.25
        stats["max_late"] = max(stats["max_late"], start - ns)
        stats["stretched"] += f > 1.01
        stats["max_stretch"] = max(stats["max_stretch"], f)
        raw = raw[: max(0, int((new_total - start) * SR))]
        a = int(start * SR)
        track[a:a + len(raw)] += raw
        cursor = start + len(raw) / SR + GAP
        nxt_ns = tl[i + 1][1] if i + 1 < len(tl) else new_total
        new_cues.append((start, min(nxt_ns - 0.05, start + dur + 0.4)))
    return track, tl, new_total, new_cues, stats


def write_vtt(path: Path, cues, new_cues):
    def f(x):
        h, r = divmod(x, 3600); m, s = divmod(r, 60)
        return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"
    out = ["WEBVTT", ""]
    for i, ((_s, _e, txt), (a, b)) in enumerate(zip(cues, new_cues), 1):
        out += [str(i), f"{f(a)} --> {f(max(b, a + 0.3))}", txt, ""]
    path.write_text("\n".join(out), encoding="utf-8")


def write_wav(path: str, track):
    import numpy as np
    pk = float(np.max(np.abs(track))) or 1.0
    pcm = (np.clip(track / max(pk, 1e-6) * 0.92, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


def pts_expr(tl):
    """setpts expression: piecewise-linear map from the original time T to the stretched time (in timebase units)."""
    e = "T/TB"
    for st, ns, f in reversed(tl):
        e = f"if(gte(T,{st:.3f}),({ns:.3f}+(T-{st:.3f})*{f:.4f})/TB,{e})"
    return e


def mux(video: Path, wav: str, total: float, new_total: float, tl, tag: str, retime: bool):
    tmp = video.with_suffix(".narr.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", wav, "-map", "0:v:0", "-map", "1:a:0"]
    if retime and any(f > 1.001 for _s, _n, f in tl):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as sf:
            sf.write(f"setpts='{pts_expr(tl)}',fps=30")
        cmd += ["-filter_script:v", sf.name, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p"]
    else:
        cmd += ["-c:v", "copy"]
    cmd += ["-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-t", f"{new_total:.3f}",
            "-metadata:s:a:0", f"handler_name={TAG} {tag}", "-movflags", "+faststart", str(tmp)]
    run(cmd)
    os.replace(tmp, video)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dir", default=".")
    ap.add_argument("--glob", default="*", help="video name pattern without extension, e.g. 'c1-power-*' (comma separated list allowed)")
    ap.add_argument("--voice", default=os.environ.get("NARRATOR_VOICE", "ar-SA-HamedNeural"))
    ap.add_argument("--rate", default="+0%", help="edge-tts speaking rate, e.g. -5%%")
    ap.add_argument("--engine", choices=["edge", "dummy"], default="edge")
    ap.add_argument("--limit", type=int, default=0, help="stop after N videos (0 = all)")
    ap.add_argument("--jobs", type=int, default=6)
    ap.add_argument("--no-retime", action="store_true", help="keep the video timing; the voice may then start late")
    ap.add_argument("--replace", action="store_true")
    ap.add_argument("--dry-text", action="store_true")
    args = ap.parse_args()

    root = Path(args.dir)
    pats = [p.strip() for p in args.glob.split(",")]
    vids = sorted(v for v in root.glob("*.mp4") if (root / (v.stem + ".ar.vtt")).exists()
                  and any(fnmatch.fnmatch(v.stem, p) for p in pats))
    if args.dry_text:
        for v in vids:
            for st, en, txt in read_vtt(root / (v.stem + ".ar.vtt")):
                print(f"{v.stem}\t{st:.1f}\t{normalize(txt)}")
        return
    cache = Path(tempfile.gettempdir()) / "cv-narration-cache"; cache.mkdir(exist_ok=True)
    done, failed = 0, []
    for v in vids:
        total, title = probe(v)
        if title is not None and title.strip() == f"{TAG} {args.voice} {args.rate}":
            continue
        if title is not None and not args.replace and not title.startswith(TAG):
            print(f"skip {v.name}: already has its own audio (use --replace)"); continue
        try:
            cues = read_vtt(root / (v.stem + ".ar.vtt"))
            texts = [normalize(c[2]) for c in cues]
            keep = [(c, t) for c, t in zip(cues, texts) if re.search(r"[\w\u0600-\u06FF]", t)]
            cues, texts = [k[0] for k in keep], [k[1] for k in keep]
            files = asyncio.run(synth_all(texts, args, cache))
            track, tl, new_total, new_cues, st = build_track(cues, files, total, not args.no_retime)
            with tempfile.TemporaryDirectory() as td:
                w = os.path.join(td, "n.wav"); write_wav(w, track)
                mux(v, w, total, new_total, tl, f"{args.voice} {args.rate}", not args.no_retime)
            write_vtt(root / (v.stem + ".ar.vtt"), cues, new_cues)
        except Exception as e:                        # one bad video must not stop the batch
            print(f"FAIL {v.name}: {e}", file=sys.stderr, flush=True); failed.append(v.name); continue
        print(f"ok {v.name}: {len(cues)} sentences, {st['stretched']} slowed (up to x{st['max_stretch']:.2f}), {st['late']} late, {total:.0f}s -> {new_total:.0f}s", flush=True)
        done += 1
        if args.limit and done >= args.limit:
            break
    print(f"narrated {done} video(s)" + (f", failed: {failed}" if failed else ""))


if __name__ == "__main__":
    sys.exit(main())

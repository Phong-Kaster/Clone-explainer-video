#!/usr/bin/env python3
"""
Assemble an episode (or a preview cut of one) from built segments.

    python projects/_tools/assemble.py <episode-dir> <out.mp4> seg:beat [seg:beat ...]

Each argument pairs a segment directory with the narration beat that plays over it,
e.g. `s03a:03a` renders projects/<ep>/s03a and lays script/v03a.wav on top.

The pipeline is the one measured in episode 01:
  1. render each segment silently at its own natural duration
  2. lay every narration clip onto ONE continuous timeline at its segment's offset
  3. master that timeline with a single BGM bed + Foley at the cuts (-14 LUFS)
  4. concat the silent segments and mux the master over the result

Step 3 is why the music does not restart at every cut: one bed spans the whole film.
"""
import json, os, subprocess, sys, shutil

LEAD = 0.25          # silence before a segment's narration starts
FFMPEG = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def run(cmd, **kw):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, **kw)
    if r.returncode:
        sys.exit(f"FAILED: {' '.join(cmd[:4])}...\n{r.stderr[-1500:]}")
    return r.stdout


def duration(path):
    return float(run([FFPROBE, "-v", "error", "-show_entries", "format=duration",
                      "-of", "csv=p=0", path]).strip())


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    ep, out = sys.argv[1], sys.argv[2]
    pairs = [a.split(":") for a in sys.argv[3:]]
    work = os.path.join(ROOT, "out", "assemble")
    os.makedirs(work, exist_ok=True)

    # 1 - render each segment silently, at whatever duration its own config declares
    plan, t = [], 0.0
    for seg, beat in pairs:
        mp4 = os.path.join(work, f"{seg}.mp4")
        print(f"  render {seg:5s} ...", end="", flush=True)
        run(["node", "core/render/render-video.mjs", f"{ep}/{seg}",
             "--aspect", "16:9", "--fps", "30", "--out", mp4])
        d = duration(mp4)
        wav = os.path.join(ROOT, ep, "script", f"v{beat}.wav")
        if not os.path.exists(wav):
            sys.exit(f"\nmissing narration {wav} - regenerate it with tts_align.py")
        plan.append({"seg": seg, "beat": beat, "mp4": mp4, "wav": wav, "at": t, "dur": d})
        print(f" {d:6.2f}s  at {int(t//60)}:{t%60:05.2f}")
        t += d
    total = t

    # 2 - one continuous voice timeline
    ins, filt, mixn = [], [], []
    for i, p in enumerate(plan):
        ins += ["-i", p["wav"]]
        ms = int(round((p["at"] + LEAD) * 1000))
        filt.append(f"[{i}]adelay={ms}|{ms}[a{i}]")
        mixn.append(f"[a{i}]")
    voice = os.path.join(work, "voice.wav")
    run([FFMPEG, "-y", "-v", "error", *ins, "-filter_complex",
         ";".join(filt) + ";" + "".join(mixn) +
         f"amix=inputs={len(plan)}:normalize=0,apad=whole_dur={total:.3f}",
         "-ar", "48000", "-ac", "2", voice])

    # 3 - Foley on the cuts, one BGM bed across the whole film, -14 LUFS master
    events = [{"t": 0.15, "sfx": "stamp", "gain": 0.8}]
    for p in plan[1:]:
        events.append({"t": round(p["at"], 2), "sfx": "whoosh", "gain": 0.7})
    events.append({"t": round(total - 2.2, 2), "sfx": "chime", "gain": 0.7})
    ev = os.path.join(work, "events.json")
    json.dump(events, open(ev, "w"))
    master = os.path.join(work, "master.wav")
    run([sys.executable, "core/audio/mix_master.py", "--duration", f"{total:.3f}",
         "--bgm", "editorial_pulse", "--bgm-gain", "0.22",
         "--events-json", ev, "--voice", voice, "--out", master])

    # 4 - concat video, mux the master
    lst = os.path.join(work, "concat.txt")
    with open(lst, "w") as f:
        for p in plan:
            f.write(f"file '{os.path.basename(p['mp4'])}'\n")
    silent = os.path.join(work, "silent.mp4")
    run([FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", silent])
    run([FFMPEG, "-y", "-v", "error", "-i", silent, "-i", master,
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", out])

    d = duration(os.path.join(ROOT, out))
    print(f"\n{out}  {int(d//60)}:{d%60:05.2f}  ({len(plan)} segments)")


if __name__ == "__main__":
    main()

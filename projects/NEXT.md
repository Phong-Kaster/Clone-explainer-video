# Where we stopped — 2026-12-17

Branch `studio`. `main` mirrors upstream and holds none of our work.
Sync is `git fetch upstream && git checkout main && git merge --ff-only upstream/main && git push origin main && git checkout studio && git merge main`.

---

## Episode 01 — McDonald's Vietnam · 12 of 17 segments built

Target length 5:35 (335.1s), measured from the narration, not guessed. See `mcd-vietnam/TIMELINE.md`.

| | Segments | Status |
| --- | --- | --- |
| `swiss-kinetic` | s02, s07b, s08, s12, s14 | ✅ built, retimed |
| `kinetic-data-poster` | s03a, s03b, s05, s09 | ✅ built |
| `border-microcartography` | s04, s10, s13 | ✅ built |
| **`infographics-flat-motion`** | **s01, s06a, s06b, s07a, s11** | ⬜ **DNA skin done, template not built** |

`polymatter-vector-econ` and `oversimplified-history-stage` are **out of the DNA** as of
2026-12-17 — see the decision below. All five of their segments were unbuilt, so the swap cost
nothing.

Narration for all 17 is written and measured (`mcd-vietnam/script/`). The `.wav` files are
gitignored — regenerate with:

```bash
for i in 01 02 03a 03b 04 05 06a 06b 07a 07b 08 09 10 11 12 13 14; do
  python core/audio/tts_align.py --script-file projects/mcd-vietnam/script/b$i.txt \
    --lang en --rate "+8%" --out-wav projects/mcd-vietnam/script/v$i.wav \
    --out-json projects/mcd-vietnam/script/v$i.json
done
```

Preview the cut so far (needs ffmpeg on PATH):

```bash
python projects/_tools/assemble.py projects/mcd-vietnam out/preview.mp4 \
  s02:02 s03a:03a s04:04 s09:09 s10:10 s12:12 s14:14
```

### Next action

Build `templates/infographics-flat-motion/` — lift the character rig and the five sets
(`bank`, `hearing`, `market`, `lesson`, `payoff`) out of the upstream demo into a module a
segment drives from a CONFIG, the way the other three templates work. The DNA skin it will
wear is already done and committed. Then the five remaining segments, then assemble all 17.

---

## Decisions taken on 2026-12-17 (do not relitigate)

**`infographics-flat-motion` is the character slot, carrying five segments instead of three.**
Seven 2D styles were rendered and compared frame by frame (contact sheets regenerable via
`projects/_tools/restyle_flat_motion.py`). It is the only one whose rig takes wrist coordinates
and solves the elbow, has `talk`/`blink`/`angry`/`lean`, and ships a named reusable cast — i.e.
the only one that can carry recurring characters across episodes. Its two defects are fixed by
config, not code: the default hand is a plain circle at radius 32 (now ×0.58) and there is no
walk cycle (not needed — flat-vector explainers stage, they do not walk).

**`polymatter-vector-econ` and `oversimplified-history-stage` leave the DNA.** The first bakes
a Walmart spark and a tortilla bag into chapter 1; the second's maps are hand-drawn schematics
with no lon/lat, so pointing them at Vietnam means redrawing by hand. Both were already flagged
in this file; with a working character slot neither earns its remaining segments.

**The channel's look is variant E** — 7px ink outline, restrained slate/brick/bone palette,
shading flattened. Recorded in `templates/_dna/channel-dna.js`; the reasoning, and the three
palette findings that cost a render each, are in `REUSABLE.md`.

**Style imitation is a brand problem, not a legal one.** Copyright does not protect style, and
the template contains no upstream assets — it is procedural code. The real risk is looking like
one of the many AI channels using that same un-outlined flat look, which is why the outline
matters. Separate and real: do not copy a channel's *name*, logo or thumbnail formula.

**Topic choice is not gated on novelty.** Rejecting well-covered subjects (Nokia, Blockbuster,
IKEA) was wrong — recommendation needs proven demand, and for a channel with no history a
familiar title is easier, not harder. The moat is the pipeline and the local knowledge, not the
subject. The test is "what does our version do better, and is it visible in the thumbnail?"
Angle, not event, is what has to be fresh.

## Decisions taken on 2026-12-16 (do not relitigate)

**Channel DNA stays multi-template, not one style.** One style end-to-end works for channels whose
*subject is physical* (Neo's fibre cable, JaredOwen's bulldozer — the style IS the subject). This
channel's subject is economic: market share, prices, timelines. There is no object to cut away, so
a single 3D world would fight the content every episode. Identity comes instead from a shared
channel skin — one palette, one typeface, the fixed header rule, one music bed, one voice.

**`swiss-kinetic` is demoted to short interstitials.** It read as PowerPoint because it was cast at
5.25s per beat; the upstream demo runs 6 beats in 20s (3.35s each). All four long segments were
retimed to the narration's own clause boundaries (1.6–3.5s per beat) and the camera move was
doubled. It should never again carry a 20s segment alone.

**Footage stays out of episode 01.** PolyMatter's real look is footage plus vector overlay; this
repo renders frames and cannot composite. Interleaving shot B-roll with rendered segments is cheap
(`assemble.py` already concats MP4s — normalise clips to 1920×1080/30fps/h264) and is planned for
episode 02. True overlay needs an alpha render path AND a separate overlay-only graphics set,
because every current style paints a full-frame background. Not worth opening before episode 01 ships.

**Episode 02 is probably not another brand case study.** The most universally watchable material in
`mcd-vietnam/RESEARCH.md` is the part that never made the McDonald's cut: bánh mì ₫25,000 against
₫8.3M monthly income, and street kitchens making cooking at home the expensive option. That is a
"where your money goes" episode — no politics, all ages, advertiser-safe, reuses the built
templates, and keeps the local-knowledge moat. Sourced already.

---

## Rejected, with reasons

| Idea | Why not |
| --- | --- |
| One 3D style for everything (`3d-globe-network`, `machine-cutaway-3d`) | Their shots are geometry, not data. ~15 new shots per episode = modelling work, not config. Breaks the 1.5-day budget. |
| Machinery / tanks niche | Genuinely easier content (no sourcing burden, evergreen, all-ages) but **no moat** — head-on with JaredOwen 4.45M and Lesics 6.5M with no structural advantage. Tanks additionally carry weapons-related ad limits. |
| Bin Laden raid in `fern-3d-crime-room` | Technically the easiest of the three — architecture is boxes, the compound layout is public, and the style has the repo's best primitive vocabulary (`box` `bevel` `cyl` `ball` `conduit` + `createPhysicalWorld`). But it breaks the all-ages criterion, carries sensitive-event ad risk, and has zero moat: Fern, Vox and LEMMiNO have all done it. **The format is worth keeping for a SEA subject** — Cu Chi tunnels, a market's layout, a McDonald's kitchen against a bánh mì cart. |
| Most of collection 05's map styles | 16–17 of its 31 are military/history. And `empire-territory-timelapse`, `oversimplified-history-stage` and `rise-fall-map-essay` have **zero lon/lat references** — their maps are hand-drawn schematics, so re-pointing them at Vietnam means redrawing by hand. `border-microcartography` was the exception: a real projection, which is why the Vietnam atlas dropped straight in. |

**Still worth adding later:** `empire-territory-timelapse` (@RealLifeLore) — "Market Conquest Map
Timelapse", built for regional rollout timelines. Exactly this niche's recurring shot. Needs rewiring
onto a projection, but `vietnam-atlas.js` already exists. ~1 day. Defer to episode 02+.

---

## Episode 01 thumbnail

`projects/mcd-vietnam/thumbnail/scene.js`, rendered with:

```bash
python projects/_tools/restyle_flat_motion.py out/thumbnail/mcd.html     --scene projects/mcd-vietnam/thumbnail/scene.js
node core/render/render-video.mjs out/thumbnail/mcd.html --poster out/thumbnail/mcd.webp
```

Two headline options were rendered: *"McDONALD'S / LOST VIETNAM"* and *"IT BEAT / McDONALD'S"*.
**Prefer the second.** McDonald's has not left Vietnam — it missed its own 100-store target
badly, which is not the same thing, and an overstated thumbnail is the cheapest possible way
for a new channel to lose an argument in its own comments.

**Unverified:** the ₫25,000 bánh mì price on the tag comes from `RESEARCH.md` and has not been
re-sourced. Check it before publishing.

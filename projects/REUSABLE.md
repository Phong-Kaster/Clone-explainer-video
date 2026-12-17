# Reusable assets — what survives episode 01

Living inventory. Anything listed here is paid for **once** and costs nothing on
episode 02 onwards. Update it whenever something becomes reusable.

Legend: ✅ built · 🔄 in progress · ⬜ planned

---

## 1 · Style templates (`templates/`) — the expensive part

Parameterised modules derived from upstream demos. A segment file supplies a CONFIG
and calls `mount()`; nothing else is written per episode.

| Status | Template | Uses in ep01 | What it gives every future episode |
| --- | --- | ---: | --- |
| ✅ | `swiss-kinetic/swiss-kinetic.js` | 5 | Chapter cards, thesis statements, closers. Any number of beats, any runtime. |
| ✅ | `kinetic-data-poster/kinetic-data-poster.js` | 4 | Ranked bars with a headline total; two-disc share comparison. Any card count, any runtime, minority or majority subject. |
| ✅ | `border-microcartography/border-map.js` + `vietnam-atlas.js` | 3 | Any country map: procedural relief, true lon/lat projection, highlighted host country, city dots, red caption bar. |
| 🔄 | `infographics-flat-motion/` | 3 | Characters explaining a mechanism. DNA skin + outline done (`templates/_dna/channel-dna.js`); the rig and the five sets still have to come out of the demo into a CONFIG module. |
| ⬜ | `polymatter-vector-econ/` | 2 | Two-value price comparison |

**Why these are reusable, not just copies:** each removes a hardcoded limit from the upstream
demo — limits that only surface when you point the style at different data.

- `swiss-kinetic` indexed its geometry by beat number, so it could only ever have six beats,
  and its runtime was fixed at 20s. Beats now carry an `art` field chosen independently of
  the beat count, and duration derives from the last beat plus a tail.
- `kinetic-data-poster` assumed five-second chapters (its easing constants broke at any other
  length) and, in the share card, that the highlighted slice was the **majority** — Tesla's
  Model 3/Y was 94% of deliveries. Point it at a minority (McDonald's 7.1%) and the companion
  disc outgrew the 1920px frame and ran under the type. Areas now stay proportional, the larger
  disc takes the base radius, and the two layout slots swap so the larger disc gets the roomy one.
  Numbers also print through `formatNumber()`, which rounds decimals away, so rows accept an
  explicit display string: `[label, value, text]`.
- `border-microcartography` hardcoded three subjects (Lesotho, San Marino, Vatican City), two
  baked relief textures and a caption list keyed by scene index. The projection, the procedural
  relief generator and the coastline renderer were already general — only the wiring was not.
  Atlas, relief box, mountain belts and every label now come from CONFIG.

## 2 · Method — knowledge that does not expire

| Status | Asset | Why it keeps paying |
| --- | --- | --- |
| ✅ | **Probe before committing to a style** | Render one poster frame per chapter first. Found the Walmart logo in `polymatter` ch.1 and the Tesla car in `kinetic-data-poster` ch.1 before either reached a film. |
| ✅ | **Check demo file size** | Over ~300 KB means embedded photographic assets, not pure code. `vox-halftone` is 1.6 MB of base64 satellite JPEG with Copernicus attribution; `finance-diorama-3d` is 3.4 MB. |
| ✅ | **TTS-first assembly** | Write narration → measure with `tts_align.py` → size each segment to voice + hold → render → concat. Never guess a segment length. |
| ✅ | **Sentence cues drive visual beats** | `script/v*.json` carries word-aligned cues. Beat boundaries go on sentence boundaries, so cuts land with the voice instead of near it. |
| ✅ | **Phonetic spelling for the TTS only** | `bahn-mee`, `Foo Kwok`, `Nya Chang` in the script files; correct spelling on screen. The English neural voice mangles Vietnamese orthography. |
| ✅ | **Split any beat over ~24s** | Style arcs are ~20-24s. Three beats were split in ep01 after measurement. |
| ✅ | **readcheck is necessary, not sufficient** | It samples frames. In ep01 it passed a share card whose disc visually ran under the headline. Always eyeball a contact sheet of poster frames as well. |
| ✅ | **Pick the card kind by magnitude** | A two-disc share comparison stops reading below ~5%. For 0.9% (a Big Mac against a monthly wage) a ranked bar carries it — the sliver next to a full bar *is* the argument. |
| ✅ | **Do not zoom past the relief resolution** | The terrain texture is ~100px per degree. A Hanoi district shot at 300px/deg was a 3× magnification: soft, and with no coastline left for context. Pull back and let the caption name the districts. |
| ✅ | **Never let a country label land on a neighbour** | At 15°N Vietnam is ~60 km wide and cannot hold its own name; the label sat over Laos. Put country labels on the widest part of the landmass (for Vietnam, the north around 104.75°E 22.25°N). |
| ✅ | **Respect each style's native beat rhythm** | `swiss-kinetic` runs 6 beats in 20s upstream — 3.35s each. Cast at 5.25s it stopped reading as motion and looked like PowerPoint. Check the demo's own beat spacing before deciding how many beats a segment gets. |
| ✅ | **Grep for the import alias, not the library name** | `machine-cutaway-3d` does `import * as T from "three"`, so a search for `THREE.*Geometry` returned zero and led to the wrong conclusion that it was hand-drawn 2D. It is real Three.js with a mechanical parts library. |

### Vietnam atlas — built once, every episode about Vietnam reuses it

`templates/border-microcartography/vietnam-atlas.js` holds Vietnam plus mainland South-East
Asia as SVG paths in the engine's map space (lon×100, −lat×100), derived from **Natural Earth
1:50m admin-0** (public domain, no attribution required), decimated to ~0.03° for Vietnam and
~0.07° for the surrounding landmass. It also carries the relief bounding box and the mountain
belts (Annamite chain, northern highlands, Yunnan edge, Thai/Burmese ranges) that the
procedural terrain generator needs. Any future Vietnam episode imports it unchanged; another
country is the same recipe with a different country name in the extraction script.

### Channel DNA — the house look, decided once

`templates/_dna/channel-dna.js` holds the channel's visual identity as a layer applied over a
style's own drawing calls, not as redrawn art. Three knobs and a palette:

- **Palette snap.** Every fill in a frame — figures, sets, props, sky — is mapped to its
  nearest entry in a fixed 20-colour list. One lever re-skins a whole scene, and two unrelated
  scenes come out looking like the same channel. It is by far the cheapest identity lever found.
- **`INKED()` silhouette outline.** The group is rendered offscreen, tinted, and stamped in a
  ring behind the clean copy.
- **`head` / `hand` multipliers**, and a `flatten` flag that drops the translucent shade/light
  overlays.

**Why an outline and not just a palette:** `@TheInfographicsShow`'s single clearest signature
is that it has *no* outlines. A restyle that only changes colour still reads as that channel —
this was visible side by side in the probe (variant D vs variant E). Adding an outline changes
the identity at the structural level, which is also the answer to the "can we be sued" question:
style is not copyrightable and the template contains none of their assets, but looking like a
clone farm is a channel problem regardless of the law.

Three findings that cost a render each:

| Finding | Why |
| --- | --- |
| **A palette needs its mid desaturated band** | Without `#75606B` / `#5A6472` / `#4F4A55` / `#343B44`, suit lapel trims (`#374867`, `#795362`) find no near neighbour and snap into the dark end of the skin ramp — brown wedges on every shoulder. |
| **A palette needs a colour for whatever the episode draws** | Food pulled entirely into brick until `#D9A24B` (crumb) and `#6E8B5E` (herb) were added. Budget one or two palette slots per new subject. |
| **Stamp outlines on whole pixels, and clear the scratch canvas whole** | Fractional `drawImage` destinations make the resampler reach outside the sub-rectangle and pick up the previous group's pixels — a hard vertical seam across the frame. Blit narrow, clear wide. |

`INKED()` takes the group's box in local coordinates and blits only that rectangle. The
full-frame version was 20 full 1920×1080 copies *per figure* — fine for stills, far too slow for
a 6-minute render.

## 3 · Tooling

| Status | Asset | Note |
| --- | --- | --- |
| ✅ | `projects/_tools/restyle_flat_motion.py` | Applies the channel DNA to the upstream flat-motion demo (never editing it in place) and optionally swaps its five shots for a scene file. Scaffolding until the real CONFIG template exists. |
| ✅ | `projects/_tools/assemble.py` | Builds a film from `seg:beat` pairs — renders each segment silently, lays every narration clip on **one continuous audio timeline**, masters it with a single BGM bed plus Foley at the cuts, then concats and muxes. One bed across the whole film is why music does not restart at each cut. Works for a full episode or any preview subset. |

## 4 · Engine patches

| Status | Asset | Note |
| --- | --- | --- |
| ✅ | `--start-time` on `render-video.mjs` | Cuts a clean window out of a style. Isolated in commit `f0bcb3a` so it can be sent upstream as a PR — if merged, our only divergence from upstream disappears. |

## 5 · Repo workflow

| Status | Asset | Note |
| --- | --- | --- |
| ✅ | `main` mirrors upstream, work on `studio` | Makes the sync step a guaranteed fast-forward. |
| ✅ | Never edit `styles/` or `core/` in place | The rule that actually prevents conflicts. See `projects/README.md`. |
| ✅ | `projects/.gitignore` | Keeps regenerable `*.wav` and `*.mp4` out of history — 53 MB caught in ep01. |

## 6 · Research

| Status | Asset | Note |
| --- | --- | --- |
| ✅ | Recurring source set for SEA brand stories | Inside Retail Asia, Retail News Asia, Saigoneer, Vietnam Briefing, B-Company, The Investor, VnExpress International. These carry store counts, market share and entry/exit news for most chains operating in Vietnam. |
| ✅ | Framing rule | Report an **undershoot against a stated target**, not a "failure". Accurate, more interesting, and keeps the script defensible. |

## 7 · Planned, not yet built

| Asset | Why it will pay |
| --- | --- |
| **B-roll library of everyday Vietnam** | Street traffic, food stalls, markets, people eating. Shot once on a phone, reused by every episode about Vietnamese consumers — the same amortisation as a template. The single asset a foreign creator covering Vietnam cannot obtain. Episode-specific footage (one named store) does **not** amortise. |
| **Interleaved footage in `assemble.py`** | It already concats MP4s; clips normalised to 1920×1080/30fps/h264 drop in as ordinary segments. ~half a day. Gets ~80% of the PolyMatter feel. |
| `empire-territory-timelapse` template | @RealLifeLore's "Market Conquest Map Timelapse" — regional rollout over time, this niche's recurring shot. Needs rewiring onto a projection; `vietnam-atlas.js` already exists. ~1 day. |

**Known pipeline limit — overlay compositing.** True PolyMatter-style graphics-over-footage needs an
alpha render path (`render-video.mjs` currently screenshots JPEG, which has no alpha) *and* a separate
overlay-only graphics set, because every current style paints a full-frame background — remove it and
the style is no longer itself. That is a second template branch, not a pipeline tweak.

## 8 · Still per-episode (never amortises)

Research and sourcing · script writing · filling in each segment's CONFIG · render · QA.
Budget ~1.5 days per episode once section 1 is complete.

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
| ⬜ | `kinetic-data-poster/` | 4 | Rankings, big numbers, share donuts |
| ⬜ | `border-microcartography/` | 3 | Country maps, highlight + magnifier inset |
| ⬜ | `infographics-flat-motion/` | 3 | Characters explaining a mechanism |
| ⬜ | `polymatter-vector-econ/` | 2 | Two-value price comparison |

**Why these are reusable, not just copies:** each one removes a hardcoded limit from the
upstream demo. `swiss-kinetic` for example indexed its geometry by beat number, so it could
only ever have six beats and a 20-second runtime. Beats now carry an `art` field chosen
independently of the beat count, and duration derives from the last beat plus a tail.

## 2 · Method — knowledge that does not expire

| Status | Asset | Why it keeps paying |
| --- | --- | --- |
| ✅ | **Probe before committing to a style** | Render one poster frame per chapter first. Found the Walmart logo in `polymatter` ch.1 and the Tesla car in `kinetic-data-poster` ch.1 before either reached a film. |
| ✅ | **Check demo file size** | Over ~300 KB means embedded photographic assets, not pure code. `vox-halftone` is 1.6 MB of base64 satellite JPEG with Copernicus attribution; `finance-diorama-3d` is 3.4 MB. |
| ✅ | **TTS-first assembly** | Write narration → measure with `tts_align.py` → size each segment to voice + hold → render → concat. Never guess a segment length. |
| ✅ | **Sentence cues drive visual beats** | `script/v*.json` carries word-aligned cues. Beat boundaries go on sentence boundaries, so cuts land with the voice instead of near it. |
| ✅ | **Phonetic spelling for the TTS only** | `bahn-mee`, `Foo Kwok`, `Nya Chang` in the script files; correct spelling on screen. The English neural voice mangles Vietnamese orthography. |
| ✅ | **Split any beat over ~24s** | Style arcs are ~20-24s. Three beats were split in ep01 after measurement. |

## 3 · Engine patches

| Status | Asset | Note |
| --- | --- | --- |
| ✅ | `--start-time` on `render-video.mjs` | Cuts a clean window out of a style. Isolated in commit `f0bcb3a` so it can be sent upstream as a PR — if merged, our only divergence from upstream disappears. |

## 4 · Repo workflow

| Status | Asset | Note |
| --- | --- | --- |
| ✅ | `main` mirrors upstream, work on `studio` | Makes the sync step a guaranteed fast-forward. |
| ✅ | Never edit `styles/` or `core/` in place | The rule that actually prevents conflicts. See `projects/README.md`. |
| ✅ | `projects/.gitignore` | Keeps regenerable `*.wav` and `*.mp4` out of history — 53 MB caught in ep01. |

## 5 · Research

| Status | Asset | Note |
| --- | --- | --- |
| ✅ | Recurring source set for SEA brand stories | Inside Retail Asia, Retail News Asia, Saigoneer, Vietnam Briefing, B-Company, The Investor, VnExpress International. These carry store counts, market share and entry/exit news for most chains operating in Vietnam. |
| ✅ | Framing rule | Report an **undershoot against a stated target**, not a "failure". Accurate, more interesting, and keeps the script defensible. |

## 6 · Still per-episode (never amortises)

Research and sourcing · script writing · filling in each segment's CONFIG · render · QA.
Budget ~1.5 days per episode once section 1 is complete.

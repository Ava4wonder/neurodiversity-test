# Test Set + Type Set

| | |
|---|---|
| **Document** | 02: Test Set + Type Set specification |
| **Source of truth** | [`content/test-set.yaml`](../content/test-set.yaml) (v0.4.0), [`content/type-set.yaml`](../content/type-set.yaml) (v0.4.0) |
| **Generated views** | [Evidence matrix](generated/evidence-matrix.md) (every item with its evidence and sources) · [References](generated/references.md) |
| **Rules** | [Guidelines](01-question-bank-design-guidelines.md) `G-*` and `T-*` |

The YAML files are the specification. The frontend reads them at build time and the scripts validate, simulate and analyse them. This document explains their structure and records the design decisions for v0.2 and the v0.3 light profile (§4).

---

## 1. The model in one picture

```
            4 AXES (the code)                         3 EXTRA ANGLES (shown alongside)
 Senses         F Fine-tuned  ↔  S Steady           Daily rhythm   Night owl  ↔ Early bird
 Stimulation    V Vivid       ↔  Q Quiet            Body signals   Body-tuned ↔ Body-quiet
 People & mood  A Attuned     ↔  B Buffered         Focus style    Roaming    ↔ Deep focus
 Change         R Rooted      ↔  O Open
                 └──── e.g. F Q A R = "The Hearthkeeper" (1 of 16)

 Senses also has a SENSORY MAP: sound · light · touch & texture · smell & taste · temperature & humidity

            LIGHT PROFILE (module: light, v0.3)
 Brightness       L Luminous        ↔  D Dusky            Daylight & seasons  Sun-fuelled ↔ Season-steady
 Glare & flicker  G Glare-sensitive ↔  H Hardy            Evening light       Night-light sensitive ↔ easy
 Light colour     W Warm            ↔  C Cool
                   └──── e.g. L G C = "The Northern Light" (1 of 8)
 Glare & flicker has a LIGHT SENSITIVITY MAP: glare · flicker · stripes & patterns · screens
```

Every angle is a continuum (0-100 toward its first pole). The code just records which side of the middle you're on, and the report always shows how far.

## 2. Test set (`content/test-set.yaml`)

### 2.1 Structure

| Block | Purpose |
|---|---|
| `meta` | id, title, version, status, minimum age, changelog |
| `presentation` | items per page, fixed shuffle seed, back navigation |
| `sections` | `traits` (interleaved), `light` (interleaved), `pictures` (one per page), then `environment` (as listed) |
| `response_scale` | 5-point labelled agreement scale, values 0-4 |
| `dimensions` | the 7 core angles (§2.2) and 5 light angles (§4) |
| `items` | the statements (§2.3) |
| `attention_checks` | 2 instructed-response items (not scored) |
| `tasks` | optional Go/No-Go reaction task (feeds Focus style) |

### 2.2 Angle fields

`id`, `module` (`core` default, or `light`), `role` (`axis` or `angle`), `name`, `question`, `construct`, `refs`, `poles` (exactly 2, each with `letter` (axes only), `name`, `short`, `description`, `strengths`, `watch_outs`, `tips`) and optional `channels` (`id`, `name`, `icon`, `tips.high`, `tips.low`).

### 2.3 Item fields

| Field | Required | Notes |
|---|---|---|
| `id` | ✓ | `SNS-01` … for trait items, `ENV-01` … for surroundings items. Never reused. |
| `section` | ✓ | `traits` or `environment` |
| `format` | | `likert` (default), `bipolar` (needs `poles`), `choice` (needs `options[].scores`), `image_choice` (options also need `image`: `scene`, `level`, `cct`, `variant`) |
| `dimension` + `keyed` | scored likert/bipolar | `forward` = toward the angle's **first** pole. Omit `dimension` for descriptive-only items. |
| `channel` | | sub-score within the angle (Senses channels) |
| `text`, `facet`, `rationale`, `status` | ✓ | |
| `evidence` | ✓ | `level`, `basis`, `refs` |
| `topic`, `icon` | environment items | used by the "ideal surroundings" panel |

### 2.4 Inventory (v0.3.0, core module)

Whole test: 82 scored items, 1 descriptive item, 2 attention checks (≈ 14 minutes). Core module below; light module in §4.

| Angle | Role | Scored items | established | emerging | Keyed toward 2nd pole |
|---|---|---:|---:|---:|---:|
| Senses (F/S) | axis | 13 | 6 | 7 | 5 |
| Stimulation (V/Q) | axis | 9 | 5 | 4 | 4 (+ choice item) |
| People & mood (A/B) | axis | 8 | 4 | 4 | 4 |
| Change (R/O) | axis | 8 | 5 | 3 | 3 |
| Daily rhythm | angle | 4 | 4 | 0 | 1 |
| Body signals | angle | 4 | 2 | 2 | 1 |
| Focus style | angle | 6 | 2 | 4 | 3 |

(`ENV-02`, the sound choice item, feeds both Senses and Stimulation, so it is counted in both rows.)

**Senses channels:** sound (SNS-01, SNS-02, ENV-02), light (SNS-03, SNS-04; the quick measure, with the light profile going deeper), touch & texture (SNS-05, SNS-06, SNS-07 food texture), smell & taste (SNS-08, SNS-09), temperature & humidity (SNS-10, SNS-11, SNS-12 humidity).

**Environment section ("ideal surroundings"):**

| ID | Topic | Format | Feeds |
|---|---|---|---|
| ENV-01 | light | bipolar (dimmer ↔ brighter) | **Brightness** (brighter = Luminous); moved from Senses in v0.3 |
| ENV-02 | sound | choice (5 options) | Senses / sound **and** Stimulation |
| ENV-03 | temperature | bipolar (cooler ↔ warmer) | descriptive only: a direction, not a sensitivity |

**Design notes**
- **Humidity is now scored** (SNS-12, *emerging*). Humidity is a classic thermal-comfort factor [@fanger1970] and thermal comfort varies between people [@wang2018]. Sensitivity to humidity specifically is little studied, hence half weight.
- **Sound (ENV-02)** separates two different reasons people prefer a sound environment: needing silence (noise sensitivity [@weinstein1978]) and using background noise to focus (stimulation seeking [@soderlund2007]).
- **Either/or items** (STM-08 "night out vs evening in", CHG-08 "plan vs decide each morning", RHY-01) give the test an MBTI feel and are scored like any bipolar item.
- **Removed in v0.2:** reading, number and motor-coordination items (learning differences, not sensitivities) and all condition-derived items. They remain in git history (v0.1.0).

## 3. Type set (`content/type-set.yaml`)

### 3.1 Families and badges

The first two letters (Senses × Stimulation) define 4 families, each with a mascot. The last two letters appear as badges on the card: **heart** = Attuned, **shield** = Buffered, **sprout** = Rooted, **paper plane** = Open.

| Family | Letters | Mascot | Idea | Sources |
|---|---|---|---|---|
| Sanctuary | F Q | rabbit | fine-tuned senses, loves calm | [@aron2012; @lionetti2018] |
| Kaleidoscope | F V | hummingbird | fine-tuned *and* stimulation-hungry | [@brown2001; @hoyle2002] |
| Adventure | S V | otter | steady senses, seeks action | [@hoyle2002; @brown2001] |
| Grounded | S Q | turtle | steady senses, calm pace | [@lionetti2018; @brown2001] |

### 3.2 The 16 types

| Code | Type | Tagline |
|---|---|---|
| FQAR | The Hearthkeeper | Creates calm, safe places where people can breathe. |
| FQAO | The Poet | Feels everything deeply and lets life surprise it. |
| FQBR | The Artisan | Precise senses, steady hands, a calm workshop. |
| FQBO | The Naturalist | Quietly observant, curious about what comes next. |
| FVAR | The Choreographer | Loves intensity, on a well-planned stage. |
| FVAO | The Spark | All senses on, chasing the next bright idea. |
| FVBR | The Connoisseur | Seeks rich experiences and savours every detail. |
| FVBO | The Kaleidoscope | Vivid, changeable and endlessly curious. |
| SVAR | The Host | Brings people together and keeps good times running. |
| SVAO | The Free Spirit | Up for anything, and brings everyone along. |
| SVBR | The Captain | Steady at the helm, even in rough seas. |
| SVBO | The Explorer | Thrives on new horizons and unpredictable days. |
| SQAR | The Gardener | Patient care and a well-tended routine. |
| SQAO | The Companion | Easygoing, warm and happy to go with the flow. |
| SQBR | The Anchor | Calm, consistent and hard to knock off course. |
| SQBO | The Navigator | Calm in any weather, open to any course. |

### 3.3 Where the report text comes from

- **Type:** name, tagline and a 2-3 sentence summary of the letter combination (`type-set.yaml`).
- **Each angle:** description, strengths, watch-outs and tips of the pole you lean toward (`test-set.yaml → poles`). For a *balanced* angle, the report shows both poles. Every claim therefore traces back to one angle and its cited construct.
- **Ideal surroundings:** channel tips (`channels[].tips`), pole tips, and your direct answers to ENV-01 to ENV-03.

## 4. Light profile module (v0.3)

Light was a single Senses channel in v0.2, which was too coarse to separate people's light preferences. The light profile measures light from five angles, using 30 extra items in a "Your light world" section.

### 4.1 Light angles and items

| Angle | Role | Poles | Items | established | emerging | Channels |
|---|---|---|---:|---:|---:|---|
| Brightness (LUX) | light axis | **L**uminous ↔ **D**usky | 8 (incl. ENV-01) | 0 | 8 | – |
| Glare & flicker (GLR) | light axis | **G**lare-sensitive ↔ **H**ardy | 9 | 4 | 5 | glare 3 · flicker 2 · stripes & patterns 2 · screens 2 |
| Light colour (TON) | light axis | **W**arm ↔ **C**ool | 6 (2 either/or) | 0 | 6 | – |
| Daylight & seasons (SUN) | light angle | Sun-fuelled ↔ Season-steady | 4 | 2 | 2 | – |
| Evening light (EVE) | light angle | Night-light sensitive ↔ Night-light easy | 4 | 3 | 1 | – |

**Design notes**
- **Liking light is not the opposite of being bothered by it.** Photophilia and photophobia are separate dimensions [@bossini2009], so Brightness and Glare & flicker are separate axes. This is what lets the test tell apart someone who wants *bright but soft* light from someone who wants *dim* light.
- **Brightness** items are *emerging*. Self-chosen light levels vary widely between people [@begemann1997; @vanduijnhoven2021], but no validated adult scale measures light-level preference directly.
- **Glare & flicker** combines discomfort glare [@pierson2018], visual discomfort [@conlon1999], pattern glare with general-population norms [@evans2008] and flicker [@veitch2024]. Its four channels drive specific advice (e.g. flicker-free bulbs, matte surfaces, dark mode).
- **Light colour** is personal: there is no universal pleasing colour temperature [@fotios2017], and warm vs cool light affects mood differently across people [@knez1995]. Two either/or items ask about home and work separately.
- **Daylight & seasons** and **Evening light** rest on stronger evidence: seasonality in the general population [@kasper1989], and 50-fold differences in evening-light sensitivity [@phillips2019; @chang2015]. They're extra angles, not part of the light code, because they describe timing rather than the kind of light preferred.

### 4.2 Picture items (v0.4)

Five "Pick the picture" questions, one per page. The pictures are computed scenes in which only the light changes (guidelines §4.8-4.9):

| ID | Question | Options | Feeds |
|---|---|---|---|
| PIC-01 | Which room would you most like to relax in this evening? | 3 × 3 grid: brightness (bright / medium / dim) × colour (warm 2700 K / neutral 4000 K / cool 6500 K) | Brightness + Light colour |
| PIC-02 | Which desk would you choose for focused work or study? | the same grid, work context | Brightness + Light colour |
| PIC-03 | Which light would you put over your table? | bare bulb · spotlight · fabric shade · ceiling uplight | Glare & flicker (glare) |
| PIC-04 | Which spot by a window would you choose? | full sun · bright but shaded · sheer curtain · blinds half-closed | Brightness + Glare & flicker (glare) |
| PIC-05 | Which screen would be most comfortable for an hour? | bright white · dimmed grey · dark mode · warm night mode | Glare & flicker (screens) + Light colour |

One choice in a grid places a person on two axes at once. Asking about both relaxing and working captures people whose preference changes with the activity. All picture items are *emerging* evidence [@newsham2005; @newsham2010], weighted 0.5.

### 4.3 The 8 light types

| Code | Light type | Emblem | Ideal light, in one line |
|---|---|---|---|
| LGW | The Golden Hour | sunset | bright and warm, but diffused, with no glare |
| LGC | The Northern Light | aurora | bright, daylight-white, soft and even |
| LHW | The Sunbather | sun | bright, warm, sunny, and glare is fine |
| LHC | The Lighthouse | lighthouse | bright, crisp, cool task light |
| DGW | The Candlelight | candle | low, warm, steady, no flicker |
| DGC | The Moonlight | moon | low, cool, gentle, dark mode |
| DHW | The Campfire | campfire | low, warm and cosy, unbothered by glare |
| DHC | The Starlight | stars | low light with cool accents |

Each light type has a practical `setup` (home, work, screens) with colour temperatures in kelvin.

### 4.4 Palettes that encode the code (v0.4)

All 24 palettes are generated from `palette_rules` in `type-set.yaml` (Oklch), so the colours carry the letters:

| Set | Letter | Visible as |
|---|---|---|
| Light types | Brightness L / D | light card / **dark card** |
| | Glare & flicker G / H | soft, muted colours / vivid colours |
| | Light colour W / C | amber hue / sky-blue hue |
| Main types | Senses × Stimulation (family) | hue: violet FQ, coral FV, blue SV, green SQ |
| | Change R / O | deeper / lighter primary |
| | People & mood A / B | rose / sand accent (plus heart / shield badge) |

`npm run palettes` regenerates them and writes [reports/palette-report.md](../reports/palette-report.md) with contrast and distinctness checks. The report adds advice from the Evening light and Daylight & seasons angles and from any glare channels that score high.

## 5. How to…

**Add an item.** Choose the angle and which pole it points to (`keyed`), and a channel if it's a Senses item. Write it per guidelines §4, then fill `facet`, `rationale` and `evidence`. Then run `npm run validate && npm run verify-refs && npm run simulate && npm run docs`, bump the version and add a changelog line.

**Add a channel.** Add it under the angle's `channels` with tips, then add ≥ 2 items with `channel:` set.

**Rename or re-describe a type.** Edit `type-set.yaml` (PATCH or MINOR version bump). The code itself must not change meaning.

**Add a fifth axis.** Add an angle with `role: axis` and lettered poles, append it to `scoring.yaml → type_code.axes`, and define all 2⁵ = 32 types (rule T-3 enforces this). This is a MAJOR change. Consider instead adding it as an extra angle.

## 6. Known gaps (backlog)

- No expert review, cognitive interviews or pilot data yet (roadmap phases 1-3).
- Not normed: scores are relative to the scale midpoint, not to other people.
- Axis independence is assumed, not yet shown. If two axes correlate strongly in the pilot, some types will be rare and the code may need revising.
- Smell & taste and temperature & humidity rest mostly on *emerging* evidence.
- Candidate additions: aesthetic sensitivity [@smolewska2006], a vestibular/movement channel, and social energy as a separate angle.
- Light module: Brightness and Light colour have only *emerging* evidence (no validated adult scale yet), so a behavioural check with a tunable lamp is planned (guidelines §9, phase 4b). Consider a short "light at work" vs "light at home" split if pilot data shows people answer differently in the two contexts.

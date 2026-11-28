# Test Set + Type Set

| | |
|---|---|
| **Document** | 02: Test Set + Type Set specification |
| **Source of truth** | [`content/test-set.yaml`](../content/test-set.yaml) (v0.2.0), [`content/type-set.yaml`](../content/type-set.yaml) (v0.2.0) |
| **Generated views** | [Evidence matrix](generated/evidence-matrix.md) (every item with its evidence and sources) · [References](generated/references.md) |
| **Rules** | [Guidelines](01-question-bank-design-guidelines.md) `G-*` and `T-*` |

The YAML files are the specification. The frontend reads them at build time and the scripts validate, simulate and analyse them. This document explains their structure and records the design decisions for v0.2.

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
```

Every angle is a continuum (0-100 toward its first pole). The code just records which side of the middle you're on, and the report always shows how far.

## 2. Test set (`content/test-set.yaml`)

### 2.1 Structure

| Block | Purpose |
|---|---|
| `meta` | id, title, version, status, minimum age, changelog |
| `presentation` | items per page, fixed shuffle seed, back navigation |
| `sections` | `traits` (interleaved), then `environment` (as listed) |
| `response_scale` | 5-point labelled agreement scale, values 0-4 |
| `dimensions` | the 7 angles (§2.2) |
| `items` | the statements (§2.3) |
| `attention_checks` | 2 instructed-response items (not scored) |
| `tasks` | optional Go/No-Go reaction task (feeds Focus style) |

### 2.2 Angle fields

`id`, `role` (`axis` or `angle`), `name`, `question`, `construct`, `refs`, `poles` (exactly 2, each with `letter` (axes only), `name`, `short`, `description`, `strengths`, `watch_outs`, `tips`) and optional `channels` (`id`, `name`, `icon`, `tips.high`, `tips.low`).

### 2.3 Item fields

| Field | Required | Notes |
|---|---|---|
| `id` | ✓ | `SNS-01` … for trait items, `ENV-01` … for surroundings items. Never reused. |
| `section` | ✓ | `traits` or `environment` |
| `format` | | `likert` (default), `bipolar` (needs `poles`), `choice` (needs `options[].scores`) |
| `dimension` + `keyed` | scored likert/bipolar | `forward` = toward the angle's **first** pole. Omit `dimension` for descriptive-only items. |
| `channel` | | sub-score within the angle (Senses channels) |
| `text`, `facet`, `rationale`, `status` | ✓ | |
| `evidence` | ✓ | `level`, `basis`, `refs` |
| `topic`, `icon` | environment items | used by the "ideal surroundings" panel |

### 2.4 Inventory (v0.2.0)

52 scored items, 1 descriptive item, 2 attention checks (≈ 9 minutes).

| Angle | Role | Scored items | established | emerging | Keyed toward 2nd pole |
|---|---|---:|---:|---:|---:|
| Senses (F/S) | axis | 14 | 6 | 8 | 6 |
| Stimulation (V/Q) | axis | 9 | 5 | 4 | 4 (+ choice item) |
| People & mood (A/B) | axis | 8 | 4 | 4 | 4 |
| Change (R/O) | axis | 8 | 5 | 3 | 3 |
| Daily rhythm | angle | 4 | 4 | 0 | 1 |
| Body signals | angle | 4 | 2 | 2 | 1 |
| Focus style | angle | 6 | 2 | 4 | 3 |

(`ENV-02`, the sound choice item, feeds both Senses and Stimulation, so it is counted in both rows.)

**Senses channels:** sound (SNS-01, SNS-02, ENV-01/02 sound), light (SNS-03, SNS-04, ENV-01), touch & texture (SNS-05, SNS-06, SNS-07 food texture), smell & taste (SNS-08, SNS-09), temperature & humidity (SNS-10, SNS-11, SNS-12 humidity).

**Environment section ("ideal surroundings"):**

| ID | Topic | Format | Feeds |
|---|---|---|---|
| ENV-01 | light | bipolar (dimmer ↔ brighter) | Senses / light (dimmer = Fine-tuned) |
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

## 4. How to…

**Add an item.** Choose the angle and which pole it points to (`keyed`), and a channel if it's a Senses item. Write it per guidelines §4, then fill `facet`, `rationale` and `evidence`. Then run `npm run validate && npm run verify-refs && npm run simulate && npm run docs`, bump the version and add a changelog line.

**Add a channel.** Add it under the angle's `channels` with tips, then add ≥ 2 items with `channel:` set.

**Rename or re-describe a type.** Edit `type-set.yaml` (PATCH or MINOR version bump). The code itself must not change meaning.

**Add a fifth axis.** Add an angle with `role: axis` and lettered poles, append it to `scoring.yaml → type_code.axes`, and define all 2⁵ = 32 types (rule T-3 enforces this). This is a MAJOR change. Consider instead adding it as an extra angle.

## 5. Known gaps (backlog)

- No expert review, cognitive interviews or pilot data yet (roadmap phases 1-3).
- Not normed: scores are relative to the scale midpoint, not to other people.
- Axis independence is assumed, not yet shown. If two axes correlate strongly in the pilot, some types will be rare and the code may need revising.
- Smell & taste and temperature & humidity rest mostly on *emerging* evidence.
- Candidate additions: aesthetic sensitivity [@smolewska2006], a vestibular/movement channel, and social energy as a separate angle.

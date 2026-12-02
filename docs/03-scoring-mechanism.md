# Scoring Mechanism

| | |
|---|---|
| **Document** | 03: Scoring Mechanism |
| **Source of truth** | [`content/scoring.yaml`](../content/scoring.yaml) (v0.4.0). Every number below is a parameter in that file. |
| **Implementation** | [`src/engine/`](../src/engine): `score.ts` (angle scores, channels), `axes.ts` (type code), `validity.ts`; tests in `engine.test.ts` |
| **Checks** | `npm test`, `npm run simulate` → [reports/simulation-report.md](../reports/simulation-report.md) |

The engine is a pure function: **answers + content files → report**. The same code runs in the browser, the tests and the research scripts. Every report keeps a full trace (item → keyed value → weight → angle score → letter), shown under "How your result was calculated".

```mermaid
flowchart LR
  A[Answers] --> B[Keying toward<br/>each angle's first pole]
  B --> C[Evidence-weighted mean<br/>angle score 0-100]
  B --> CH[Senses channel<br/>sub-scores]
  T[Reaction task] -.optional.-> C
  C --> L[Letter per axis<br/>+ clarity %]
  L --> K[4-letter code → type<br/>balanced letters, neighbour]
  CH --> E[Sensory map +<br/>ideal surroundings]
  A --> V[Validity rules]
  K & E & V --> R[Report + trace]
```

---

## 1. Keying

Each item points toward one pole of its angle. Scores always run **toward the first pole**.

| Format | Keyed value for angle *d* |
|---|---|
| likert / bipolar, `keyed: forward` (toward first pole) | `k = x` |
| likert / bipolar, `keyed: reverse` (toward second pole) | `k = 4 − x` |
| choice, image_choice | `k = options[x].scores[d]` |

**Picture grids.** In PIC-01/02 each picture carries a score on two angles: brightness row → Brightness (bright 4, medium 2, dim 0) and colour column → Light colour (warm 4, neutral 2, cool 0). One choice therefore places a person on both axes. The other picture items work the same way with their own option scores (see `test-set.yaml`). Because the picture colours are computed so that options differ only along the scored axes (guidelines §4.9), the scores match what people actually see.

## 2. Item weights from evidence

`w = item.weight` if set, otherwise `evidence_weights[level]`: **established 1.0 · emerging 0.5 · exploratory 0**. Pilot data replaces these with empirical weights such as factor loadings.

## 3. Angle score and channels

```
S_d = 100 × ( Σ w·k / Σ w ) / 4        0 = fully second pole, 50 = middle, 100 = fully first pole
```

The score requires ≥ 75 % of the angle's scored items to be answered. **Channel sub-scores** (Senses: sound, light, touch & texture, smell & taste, temperature & humidity) use the same formula over the items tagged with that channel (≥ 2 answered). They are labelled Steady (< 35), Middle (35-64) or Fine-tuned (≥ 65).

**Optional task:** the Go/No-Go reaction-time variability (`rt_cv`, weight 0.15, mapped 0.12 → 0.40) and omission rate (weight 0.10, 0 → 0.20) blend into **Focus style** toward *Roaming*: `S = 0.75 × Q + 0.15 × T_cv + 0.10 × T_om` [@kofler2013]. The mapping ranges are placeholders until norms exist.

## 4. From scores to the type code (MBTI-style)

For each of the 4 axes (`type_code.axes`: Senses, Stimulation, People & mood, Change):

```
letter   = first pole's letter  if S ≥ 50,  else second pole's letter
strength = max(S, 100 − S) %          e.g. S = 26  →  "74% Quiet"
clarity  = |S − 50| / 50 × 100        0 = exactly in the middle, 100 = fully one pole
```

| Clarity | Band | Shown as |
|---|---|---|
| 0-19 | **Balanced** | lower-case letter, "a bit of both" text, neighbour type named |
| 20-49 | Moderate | upper-case |
| 50-79 | Clear | upper-case |
| 80-100 | Strong | upper-case |

- **Code → type:** the 4 letters (e.g. `FQAR`) look up exactly one of 16 types (validated by rule T-3).
- **Neighbour type:** the code with your least-clear axis flipped. It's the type you'd most likely get on another day.
- **Confidence label:** *Clear type* (no balanced axis, all clarity ≥ 50), *Moderately clear type* (no balanced axis), or *Balanced on N angles*.

**Why a balanced band?** MBTI-style dichotomies are criticised because people near the cut-off flip letters on retest [@pittenger2005], and the underlying traits are continuous [@mccrae1989; @haslam2020]. The ±10-point band (clarity < 20) is about the retest measurement error simulated for an 8-item angle (§9). Inside it, a letter is not a reliable fact about you, so the report says so.

Extra angles (Daily rhythm, Body signals, Focus style) get the same score, strength and balanced label, but are not part of the code.

### 4b. The light code (v0.3)

`light_code` applies **exactly the same rules** (midpoint 50, balanced if clarity < 20, neighbour type) to the three light axes, in this order: Brightness (L/D) · Glare & flicker (G/H) · Light colour (W/C). That gives a 3-letter code and one of 8 light types [@bossini2009; @pierson2018; @fotios2017]. Example: Brightness 74 (L), Glare & flicker 80 (G), Light colour 25 (C) → **LGC, The Northern Light**. The Daylight & seasons and Evening light angles are scored and shown but are not part of the light code.

**Ideal lighting** combines: (1) the light type's `setup` (home, work, screens), (2) the first tip of the Evening light and Daylight & seasons poles you lean toward (general advice if you're balanced), and (3) `tips.high` for every Glare & flicker channel scoring ≥ 65 (glare, flicker, stripes & patterns, screens).

## 5. Ideal surroundings

For each Senses channel, the advice is `tips.high` (Fine-tuned), `tips.low` (Steady) or a middle-range message, together with the person's direct answer where one exists (ENV-01 light, ENV-02 sound, ENV-03 temperature). For each other angle, the advice is the first tip of the pole you lean toward, or both poles if you're balanced.

## 6. Support note

A single, non-diagnostic note appears if **Senses ≥ 85**, or **≥ 4 Senses channels ≥ 85** (`support_note`; light channels don't count). It suggests reading about sensory-processing sensitivity and neurodiversity, and says professional support is available if sensitivities make daily life hard. It never names a condition.

## 7. Worked example

A respondent leaning toward Fine-tuned, Quiet, Attuned and slightly Open:

| Axis | S (→ first pole) | Letter | Strength | Clarity | Band |
|---|---:|---|---|---:|---|
| Senses (F/S) | 74 | **F** | 74 % Fine-tuned | 48 | Moderate |
| Stimulation (V/Q) | 21 | **Q** | 79 % Quiet | 58 | Clear |
| People & mood (A/B) | 92 | **A** | 92 % Attuned | 84 | Strong |
| Change (R/O) | 46 | **o** | 54 % Open | 8 | **Balanced** |

→ Code **FQAo**: **The Poet**, *Balanced on 1 angle*. Neighbour type (Change flipped): **The Hearthkeeper (FQAR)**.

Senses arithmetic for 3 of its items: SNS-01 "notice faint sounds" answered 3 (forward) → k = 3, weight 1. SNS-02 "can work with chatter" answered 1 (reverse) → k = 3, weight 1. SNS-12 "humid air uncomfortable" answered 4 → k = 4, weight 0.5. The angle score is 100 × Σwk / Σw / 4 over all 14 Senses items. Every value is listed in the report's trace tables.

## 8. Validity rules

Each rule gives *ok*, *caution* or *invalid*, and the report shows the worst [@meade2012; @curran2016; @huang2012].

| Rule | Computation | Caution | Invalid |
|---|---|---|---|
| Attention checks | instructed items answered wrongly | 1 | 2 |
| Consistency | opposite-keyed pairs (SNS-01/02, SNS-05/06, SOC-02/08, CHG-01/05, GLR-08/09, EVE-01/04) with keyed gap ≥ 3 | 2 pairs | 4 pairs |
| Straight-lining | longest identical run; SD of likert answers | run ≥ 12 | SD < 0.35 |
| Speed | median seconds per item | < 1.5 s | < 0.8 s |

## 9. Simulation results (v0.4.0, n = 300 per type)

`npm run simulate` ([full report](../reports/simulation-report.md)):

| Check | 4-letter code | 3-letter light code |
|---|---|---|
| Full code recovered (respondents leaning 10-40 points toward each letter) | **95 %** (per letter 98-99 %) | **97 %** (per letter 99 %) |
| Retest: same full code, population sample (axes ~ Normal(50, 18)) | **47 %** | **60 %** |
| Retest: same full code, people with **no balanced angle** | **74 %** (15 % of people) | **92 %** (14 % of people) |
| Retest: same single letter per axis | 80-86 % | 80-87 % |

Validity rules: attentive respondents 0 % flagged; random 98 %; straight-lining and speeding 100 %. Adding the picture items (v0.4) raised light-code retest stability from 56 % to 60 % overall, because Brightness, Light colour and Glare & flicker each gained items.

**What this means.** Both codes recover types accurately when people really lean one way. The shorter light code is more stable on retest, because with fewer letters there are fewer chances for one to flip. In a population where many people sit near the middle, the full 4-letter code is **only moderately stable**. That is a property of any dichotomised trait model, MBTI included, not a bug. The report handles it in three ways: (1) it shows the continuous % for every angle, (2) it marks balanced letters and names the neighbour type, and (3) it presents the code as a summary, not an identity. Improving retest stability is a roadmap goal: more items per axis to cut measurement error, and empirical cut-offs from pilot data.

> Synthetic data shows internal coherence only. Real reliability and validity need the pilot ([guidelines §9](01-question-bank-design-guidelines.md#9-validation-roadmap)).

## 10. Scoring rules

| Rule | Requirement |
|---|---|
| **S-2** [auto] | Task contributions reference an existing task, metric and angle; total task weight per angle < 0.5. |
| **S-3** [auto] | Clarity and channel bands start at 0 and are ascending. |
| **S-4** [auto] | Consistency pairs are same-angle, opposite-keyed items. |
| **S-5** [auto] | The support note references existing angles. |
| S-6 | Any parameter change bumps `scoring.meta.version`, logs the reason, and re-runs the simulation; note changes in recovery or stability. |

## 11. Parameter status and calibration plan

| Parameter | v0.2 value | Status | Calibrate with |
|---|---|---|---|
| evidence weights | 1 / 0.5 / 0 | expert prior | factor loadings (pilot) |
| midpoint | 50 | scale midpoint | population median per angle (norms), so letters split the population evenly |
| balanced band | clarity < 20 (±10 points), both codes | simulated measurement error | observed SEM from test-retest (phase 5) |
| light ideal-lighting rules | channel ≥ 65 → channel tip | expert prior | pilot: which advice people find useful |
| channel bands | 35 / 65 | expert prior | norms (percentiles) |
| support note thresholds | Senses ≥ 85 or ≥ 4 channels ≥ 85 | expert prior | top ~5-10 % of the pilot distribution |
| task ranges and weights | see §3 | placeholder | normative task data |
| validity thresholds | see §8 | literature conventions | pilot distributions |

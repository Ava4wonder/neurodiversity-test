# Question Bank Design Guidelines

| | |
|---|---|
| **Document** | 01: Question Bank Design Guidelines |
| **Version** | 0.4.0 (draft) |
| **Applies to** | `content/test-set.yaml` v0.4.x, `content/type-set.yaml` v0.4.x, `content/references.yaml` |
| **Enforced by** | `npm run validate` (`src/engine/validate.ts`); rule IDs `G-x.y` / `T-x` below match the validator's messages |

These guidelines say how angles, items, types and evidence must be written, cited, versioned and validated. Automated checks enforce every rule marked **[auto]**. Human review covers the rest (checklist in §11).

Citations use `[@key]`, keys from [`content/references.yaml`](../content/references.yaml). Full list: [generated/references.md](generated/references.md).

> **v0.4:** adds **picture items** (§4.8-4.9) and **rule-generated palettes** (§8, T-6).
>
> **v0.3:** adds a **light profile** module (§3.1): 3 light axes giving a 3-letter light code and 8 light types, plus 2 extra light angles.
>
> **Change from v0.1.** The test is no longer a neurodivergent-condition screener. It is a **sensitivity profile** for the general population: people who feel "a bit different" but don't meet, and aren't seeking, a diagnosis. Results are given from several angles, MBTI-style.

---

## 1. Purpose and scope

The Sensitivity Type Profile is a **self-report, structured questionnaire** [@clark1995] with an optional behavioural task. It describes how a person responds to their sensory, social and practical environment from **4 core angles**, which combine into a 4-letter type code (16 types), plus **3 extra angles** and a **sensory map**. A **light profile** module adds 3 light axes (a 3-letter light code, 8 light types), 2 extra light angles and a light-sensitivity map.

- **Population:** people aged 16+ in the general population, especially those who feel atypically sensitive in everyday life. Neurodivergent-like traits form continua that extend well below diagnostic thresholds: autistic traits [@hurley2007], ADHD traits [@larsson2012], and sensory sensitivity, which tracks both in non-clinical adults [@robertson2013; @panagiotidi2018]. Sensitivity itself is a normal trait with low, medium and high groups in the population [@lionetti2018; @greven2019].
- **It is:** a self-understanding tool that helps people describe their sensitivities and adapt their surroundings [@pluess2015].
- **It is not:** a diagnostic or screening instrument. Results never name a condition. Diagnosis requires a qualified clinician and full criteria [@apa2022]. A single, gentle support note appears only for very high sensitivity ([doc 03 §6](03-scoring-mechanism.md#6-support-note)).
- **Out of scope for v0.2:** learning differences (reading, numbers, coordination), because they are not sensitivities, and clinical symptom severity.

## 2. Guiding principles

1. **No better end.** Every angle has two poles, each described with strengths, watch-outs and tips. Neither pole is a deficit [@pellicano2022].
2. **Continuous first, letters second.** Traits are dimensional [@haslam2012; @haslam2020], and MBTI scales behave as continua [@mccrae1989]. Every letter comes with a % strength, near-midpoint angles are labelled *balanced*, and the report names a neighbour type. This answers the main criticism of hard-dichotomy typing [@pittenger2005].
3. **Evidence before inclusion.** Every scored item cites published evidence (§7). Unsupported items are collected but not scored.
4. **Traceability.** Every number in a report can be traced to an item, a parameter and a source, and every change to a versioned changelog entry (§8).
5. **Validity framework.** Evidence is gathered on content, response process, internal structure, relations to other variables, and consequences [@aera2014], using COSMIN terminology [@mokkink2010].
6. **Accessibility and privacy.** WCAG 2.2 AA [@wcag22]. Answers stay in the browser unless the respondent exports them.

## 3. Angles (dimensions)

| Rule | Requirement |
|---|---|
| **G-3.1** [auto] | Every angle has an `id`, `role` (`axis` = part of the code, or `angle` = shown alongside), `name`, `question` and a one-sentence `construct`. Items may only reference defined angles. |
| **G-3.2** [auto] | Every angle cites ≥ 1 source for its construct (`refs`). |
| **G-3.3** [auto] | Items name their `facet`. Channels (sub-scores) are unique within an angle, and items may only use channels defined on their angle. |
| **G-3.4** [auto] | Every angle has exactly **two poles**, each with `name`, `short` and `description`. Scores run 0-100 toward the **first** pole. |
| **G-3.5** | Pole names are neutral or positive ("Steady", not "Insensitive"; "Buffered", not "Cold"). |
| **G-3.6** [auto] | Every pole has `strengths`, `watch_outs` and `tips`. Every channel has `tips.high` and `tips.low`. |
| **G-3.7** [auto] | An angle's `module` (`core` or `light`) decides which code its axes belong to. Axes in a module must be listed in that module's code (`type_code` or `light_code`). |

The v0.2 angles:

| ID | Role | Angle | First pole ↔ second pole | Construct basis |
|---|---|---|---|---|
| SNS | axis | Senses | **F**ine-tuned ↔ **S**teady | sensory threshold model [@dunn1997]; sensory-processing sensitivity [@aron2012; @smolewska2006]; adult sensory patterns [@brown2001]; multi-modality sensitivity [@robertson2013] |
| STM | axis | Stimulation | **V**ivid ↔ **Q**uiet | sensation seeking [@hoyle2002]; boredom proneness [@farmer1986]; overstimulation [@aron2012] |
| SOC | axis | People & mood | **A**ttuned ↔ **B**uffered | emotional contagion [@doherty1997]; ease of excitation [@smolewska2006] |
| CHG | axis | Change | **R**ooted ↔ **O**pen | routine seeking / resistance to change [@oreg2003]; intolerance of uncertainty [@carleton2007] |
| RHY | angle | Daily rhythm | Night owl ↔ Early bird | chronotype [@roenneberg2003; @adan2012] |
| BOD | angle | Body signals | Body-tuned ↔ Body-quiet | interoceptive awareness [@mehling2012; @garfinkel2015] |
| FOC | angle | Focus style | Roaming focus ↔ Deep focus | mind-wandering [@mrazek2013; @seli2015]; depth of processing [@aron2012] |

Senses has five **channels**: sound [@weinstein1978], light [@conlon1999], touch & texture, smell & taste [@robertson2013; @tavassoli2014] and temperature & humidity [@wang2018; @fanger1970].

### 3.1 Light profile module

| ID | Role | Angle | First pole ↔ second pole | Construct basis |
|---|---|---|---|---|
| LUX | light axis | Brightness | **L**uminous ↔ **D**usky | self-chosen light levels vary widely [@begemann1997; @vanduijnhoven2021]; photophilia [@bossini2009]; alerting effect of bright light [@souman2018] |
| GLR | light axis | Glare & flicker | **G**lare-sensitive ↔ **H**ardy | visual discomfort [@conlon1999]; discomfort glare [@pierson2018]; pattern glare [@evans2008]; flicker [@veitch2024]; photophobia [@bossini2009] |
| TON | light axis | Light colour | **W**arm ↔ **C**ool | personal colour-temperature preference [@fotios2017; @knez1995]; mixed alerting effects [@souman2018] |
| SUN | light angle | Daylight & seasons | Sun-fuelled ↔ Season-steady | seasonality [@kasper1989]; preference for daylight [@haans2014]; time outdoors [@siraji2023] |
| EVE | light angle | Evening light | Night-light sensitive ↔ Night-light easy | 50-fold differences in evening-light sensitivity [@phillips2019]; screens before bed [@chang2015]; evening light habits [@siraji2023] |

Glare & flicker has four **channels**: glare, flicker, stripes & patterns, and screens.

**Why separate Brightness from Glare & flicker?** Liking light (*photophilia*) and being bothered by harsh light (*photophobia*) are separate dimensions of photosensitivity [@bossini2009]. Someone can want a bright room *and* be bothered by glare and flicker (The Golden Hour, The Northern Light), and the advice for them differs: bright but diffuse light. Light-colour preference is personal and context-dependent, with no universal "pleasing" colour temperature [@fotios2017], so it gets its own axis.

**Why these four axes?** They cover the main ways people differ in how their environment affects them. *Senses* is how much comes in, *Stimulation* is how much you want, *People & mood* is how much the social atmosphere gets in, and *Change* is how much unpredictability unsettles you. Sensitivity and stimulation-seeking are measured separately in the literature [@brown2001; @hoyle2002], so the "sensitive but stimulation-hungry" combination (Kaleidoscope family) can be represented. The independence of the four axes must be confirmed in the pilot (§9).

## 4. Item-writing rules

### 4.1 Coverage
- **G-4.1** [auto] Each angle has **≥ 4 scored items** (weight > 0); target 6-12. Each channel has ≥ 2 scored items.
- Write an over-inclusive pool. It is easier to drop weak items than to add them later [@clark1995; @clark2019].

### 4.2 Wording
- **G-4.2** [auto] Item text is non-empty and **≤ 120 characters** (warning above).
- **Everyday intensity, not symptoms.** Describe noticing, preferring and recovering ("I notice a humming fridge"), not impairment ("Sounds are painful"). The target population is mostly below clinical thresholds.
- One idea per item. Lists of **examples of one behaviour** are allowed ("perfume or cooking"); the `rationale` says so.
- First person, present tense, concrete everyday situations, plain language (around a 12-year-old reading level), no diagnostic labels, no absolutes (*always*, *never*).
- Gender- and culture-neutral examples (§10).

### 4.3 Response formats
- **G-4.3** [auto] Allowed formats:
  - `likert`: 5-point labelled agreement, 0-4 [@preston2000].
  - `bipolar`: two labelled poles, 0-4. Used for MBTI-style either/or questions ("A lively night out ↔ A calm evening in").
  - `choice`: 2+ options, each giving a keyed value (0-4) for **every** angle the item feeds.

### 4.4 Keying and pole balance
- **G-4.4** [auto] Every scored likert/bipolar item has `keyed: forward` (agreeing moves toward the first pole) or `reverse` (toward the second). Balance per angle, as the share of items keyed toward the second pole: **30-70 % for axes**, 25-75 % for extra angles. Balanced keying controls acquiescence [@devellis2021]. Each pole should be described in its own words, not only as "not the other pole".
- **G-4.4** [auto, warn] Reverse-keyed likert items are phrased positively, without *not / never / no / -n't* [@weijters2012].

### 4.5 Neutrality and bias
- Avoid social desirability. Neither pole should sound like the "right" answer.
- Avoid confounds between angles. For example, STM items describe wanting or recovering from stimulation, not sensory detection (SNS). The pilot checks cross-loadings (§9).

### 4.6 Originality and copyright
- All item wording is **original**. Instruments (HSPS, AASP, BSSS, ECS, IUS, MCTQ, MAIA, MWQ…) are cited as **construct** sources, never copied.

### 4.7 Rationale
- **G-4.7** [auto] Every item has a `rationale`.

### 4.8 Picture items (`image_choice`)
- **G-4.8** [auto] Every picture option has a known `scene` (room, desk, lamp, window, screen), a valid colour temperature (1667-25000 K) and brightness level (0-2), and a **text label**. Labels make the item usable with screen readers and for people with colour-vision differences.
- Pictures are rendered scenes, not photos. Rendered images are an accepted way to study lighting preference [@newsham2005], but screens compress the brightness range of real rooms [@newsham2010], so picture items are weighted as *emerging*.
- **Safety:** no animation, no flashing (WCAG 2.3.1 [@wcag22]) and no high-contrast stripe patterns, which can cause discomfort or reactions even when static. Anything stripe-like (blinds) is drawn at low contrast.
- Only one thing changes per question: the light. The room, furniture and framing are identical across options.

### 4.9 Colour accuracy of picture options
- **G-4.9** [auto] In a brightness × colour-temperature grid, options must differ **only** along those two axes:
  - same brightness level → the same perceived lightness (Oklab L within 0.01) whatever the colour temperature;
  - same colour temperature → the same hue (within 6°) at every brightness level;
  - any two options at least 0.04 apart in Oklab, so they are visibly different.
- How the colours are made ([`src/engine/scene.ts`](../src/engine/scene.ts)):
  - The tint *direction* comes from the black-body chromaticity of each colour temperature [@cie2018], relative to a neutral 4000 K reference (the mired midpoint of 2700-6500 K).
  - The tint *strength* is the same for warm and cool, so "warm" and "cool" are equally far from neutral.
  - Brightness steps are equal steps of perceived lightness in Oklab [@ottosson2020].
  - Out-of-range colours are pulled toward grey rather than clipped, so hue never shifts.

## 5. Presentation

- **G-5.1** [auto] Every item belongs to a defined `section` (`traits`, `environment`).
- Trait items are interleaved across angles with a fixed seed, so everyone sees the same order. At most 6 items per page. Back navigation allowed. No time limit except inside the optional task.

## 6. Response-quality design

- **G-6.1** [auto] At least 1 instructed-response attention check [@meade2012]; v0.2 has 2.
- ≥ 3 opposite-keyed consistency pairs; long-string and response-time screening [@curran2016; @huang2012].

## 7. Evidence standard

### 7.1 Evidence levels

| Level | Definition | Default weight | Citation requirement |
|---|---|---:|---|
| **established** | The facet is measured by a validated instrument and/or has meta-analytic or replicated support. | 1.0 | ≥ 1 source |
| **emerging** | Peer-reviewed support, but indirect, mixed, single-study, or shown only in a related or clinical population. | 0.5 | ≥ 1 source |
| **exploratory** | No direct peer-reviewed evidence found. Collected and shown, **never scored**. | 0.0 | `basis` says evidence is lacking |

Weights live in `scoring.yaml → dimension_scoring.evidence_weights`. Pilot data replaces them with empirical weights (§9).

### 7.2 Rules
- **G-7.1** [auto] Cited keys exist; keys are unique; every reference is cited somewhere (warning).
- **G-7.2** [auto] Every reference states what it `supports`; articles need a DOI or URL.
- **G-7.3** [auto] Every item has `evidence.level`, `evidence.basis` and `evidence.refs` (≥ 1 unless exploratory).
- **G-7.4** [auto] Exploratory items have weight 0.
- **G-7.5** [auto] Every family and type cites sources.
- **G-7.6** Every DOI is checked against Crossref before release (`npm run verify-refs`, 0 issues).
- **G-7.7** Cite a source only for what it shows. Evidence from clinical samples (e.g. noise and ADHD [@soderlund2007]) supports at most *emerging* for a general-population item.

### 7.3 Changing a level
- *exploratory → emerging*: a peer-reviewed study supports it, **or** pilot item-total r ≥ .30 and it loads on its intended angle.
- *emerging → established*: replicated evidence, **or** confirmatory sample plus no differential item functioning (DIF) by gender or age.

## 8. Versioning and traceability

- **G-8.1** [auto] IDs are unique and **never reused**. Retire items with `status: retired`.
- **G-8.2** [auto] Cross-file versions must agree.
- **G-8.3** [auto] A `validated` test set may not contain `draft` items.
- Semantic versioning: MAJOR = scores not comparable (angle redefined, keying or formula changed; while pre-1.0, a MINOR bump such as 0.1 → 0.2 marks this); MINOR = items or types added, or re-calibration; PATCH = wording fixes that don't change meaning.
- Reports and research exports are stamped with all content versions.

### Type-set rules

| Rule | Requirement |
|---|---|
| **T-1** [auto] | Every axis pole has a unique one-letter code, across both codes (no letter means two things). |
| **T-2** [auto] | `type_code.axes` / `light_code.axes` list exactly the `role: axis` angles of the core / light module. |
| **T-3** [auto] | Every letter combination maps to **exactly one** type: 2⁴ = 16 sensitivity types, 2³ = 8 light types. Codes use valid letters in axis order. |
| **T-4** [auto] | Each type belongs to a family whose letters match the code. |
| **T-5** [auto] | Every family/type mascot has an illustration. |
| **T-6** [auto] | Palettes are **generated from `palette_rules`** (`npm run palettes`) so that colour encodes the letters, and the validator rejects any palette that drifts from its rule. Main types: hue = family, depth = Change, accent = People & mood. Light types: hue = Light colour, light or dark card = Brightness, soft or vivid = Glare & flicker. Every palette meets WCAG contrast (text ≥ 4.5:1, graphics ≥ 3:1), and any two palettes in a set are ≥ 0.04 apart in Oklab [@ottosson2020]. See [reports/palette-report.md](../reports/palette-report.md). |
| T-7 | Type texts describe the combination of poles, are positive or neutral, and never mention a condition. |
| **T-8** [auto] | Every light type has an emblem illustration and a practical `setup` for home, work and screens. |

## 9. Validation roadmap

| Phase | Activity | Acceptance criteria | Status |
|---|---|---|---|
| 0 | Evidence-cited item pool, automated rule checks, simulation ([reports/simulation-report.md](../reports/simulation-report.md)) | 0 validator errors; DOIs verified; ≥ 90 % simulated code recovery; retest stability reported | **done (v0.2.0)** |
| 1 | Expert content review (sensory-processing, occupational-therapy and personality researchers, plus people with lived experience) | I-CVI ≥ .78; S-CVI/Ave ≥ .90 [@lynn1986; @polit2006] | to do |
| 2 | Cognitive interviews, 10-15 people [@willis2005] | No item misread by ≥ 2 people | to do |
| 3 | Pilot n ≥ 300 via research exports [@boateng2018] | per item r_it ≥ .30; α/ω ≥ .70 per angle [@cronbach1951; @mcneish2018]; EFA/CFA supports 7 angles; axis inter-correlations < .40 (independence for typing) | to do |
| 4 | Convergent validity: HSPS [@aron1997; @smolewska2006], AASP [@brown2001; @brown2002], BSSS [@hoyle2002], ECS [@doherty1997], IUS-12 [@carleton2007], MCTQ [@roenneberg2003], MAIA [@mehling2012], MWQ [@mrazek2013]. Light module: PAQ photophilia/photophobia [@bossini2009], Visual Discomfort Scale [@conlon1999], Pattern Glare Test [@evans2008], SPAQ [@kasper1989], LEBA [@siraji2023] | r ≥ .50 with the matching scale | to do |
| 4b | Behavioural check of the light module: preferred desk light level and colour temperature chosen with a dimmable, tunable lamp | Brightness and Light colour scores predict the chosen settings | to do |
| 5 | Test-retest at 2-4 weeks [@mokkink2010] | ICC ≥ .75 per angle; same letter ≥ 80 % per axis; same full code ≥ 70 % for people with no balanced angle | to do |
| 6 | Norms by age band; check type frequencies; optional latent profile analysis to see whether natural clusters match the 16 codes [@spurk2020] | Percentiles in the report; documented type base-rates | to do |

Ethics approval and informed consent are required before collecting data from participants.

## 10. Ethics, safety and accessibility

- Wording: "your sensitivity type", "you lean toward…". Never "you have…".
- No condition labels in results. One gentle support note (doc 03 §6) appears for very high sensitivity, pointing to self-help reading and professional support without naming a diagnosis.
- Every report says it is not a diagnosis and includes a crisis-services line.
- Accessibility: Atkinson Hyperlegible typeface, text size and spacing controls, light/dark themes, keyboard answering (1-5), reduced motion. Colour never carries meaning alone. The optional task can always be skipped [@wcag22].
- Cultural review before translation; localise examples (cafés, festivals, open-plan offices).

## 11. Review checklist (for every change to the item pool)

- [ ] `npm run validate`: 0 errors; new warnings explained.
- [ ] New or changed items have `facet`, `rationale`, `evidence`, correct `keyed` (which pole?) and `channel` where relevant.
- [ ] New references added and `npm run verify-refs` is clean.
- [ ] Wording checked against §4.2 by a second reviewer, ideally someone from the target population.
- [ ] `npm run simulate`: code recovery and retest stability not worse; explain any drop.
- [ ] Versions bumped and changelog entries added.
- [ ] `npm run docs` re-run.

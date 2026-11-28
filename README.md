# Sensitivity Type Profile

*For minds that feel a little different.*

An evidence-cited, **MBTI-style sensitivity test**. It looks at you from **4 core angles**, which form a 4-letter code (**16 types**), plus 3 extra angles, a sensory map (sound, light, touch, smell & taste, temperature & humidity) and your **ideal surroundings**. You get a visual report and a cartoon type card.

It is built for the many people who feel "a bit different", such as easily overloaded by noise, particular about textures or temperature, quick to get bored, or drained by other people's moods, but who don't meet (and aren't looking for) a diagnosis. Sensitivity is treated as a normal trait that everyone has to some degree.

> **Not a diagnostic tool, and no type is better than another.** v0.2.0 is a *draft*: evidence-cited but not yet piloted or normed.

**Live:** https://ava4wonder.github.io/neurodiversity-test/

<p align="center">
  <img src="docs/images/results-hero.png" alt="Results page: The Spark (FVAO) type card with mascot, badges, letter code and four angle bars" width="900">
</p>

## The four angles

| Angle | First pole | Second pole | Measures |
|---|---|---|---|
| **Senses** | **F**ine-tuned | **S**teady | how strongly sound, light, texture, smell and temperature register |
| **Stimulation** | **V**ivid | **Q**uiet | appetite for intensity and novelty vs calm and a steady pace |
| **People & mood** | **A**ttuned | **B**uffered | how much other people's moods and the atmosphere get in |
| **Change** | **R**ooted | **O**pen | need for routine and predictability vs ease with change |

**Extra angles** (shown alongside the code): Daily rhythm (night owl ↔ early bird), Body signals (body-tuned ↔ body-quiet), Focus style (roaming ↔ deep).

Every angle is a continuum. The report shows **% strength** for each one, writes near-middle ("balanced") letters in lower case, and names your **neighbour type**. This is because a 4-letter code is a summary, not a fixed identity (see [Scoring §9](docs/03-scoring-mechanism.md#9-simulation-results-v020-n--400-per-type)).

<p align="center">
  <img src="docs/images/types.png" alt="Type gallery: Sanctuary family (rabbit) and Kaleidoscope family (hummingbird), four types each with heart/shield and sprout/plane badges" width="900">
</p>

**16 types in 4 families.** The first two letters set the family and mascot: Sanctuary 🐰 (FQ), Kaleidoscope 🐦 (FV), Adventure 🦦 (SV), Grounded 🐢 (SQ). Badges show the other two letters: ♥ Attuned / 🛡 Buffered, 🌱 Rooted / ✈ Open.

## The three traceable documents

The frontend holds **no test content and no scoring logic of its own**. It reads the content files at build time and runs them through a pure scoring engine. To iterate on the test, edit these:

| # | Document | Human-readable | Machine-readable (read by the app) |
|---|---|---|---|
| 1 | **Question Bank Design Guidelines** | [docs/01-question-bank-design-guidelines.md](docs/01-question-bank-design-guidelines.md) | enforced by `npm run validate` (rule IDs `G-x.y`, `T-x`) |
| 2 | **Test Set + Type Set** | [docs/02-test-set-and-type-set.md](docs/02-test-set-and-type-set.md) | [`content/test-set.yaml`](content/test-set.yaml), [`content/type-set.yaml`](content/type-set.yaml) |
| 3 | **Scoring Mechanism** | [docs/03-scoring-mechanism.md](docs/03-scoring-mechanism.md) | [`content/scoring.yaml`](content/scoring.yaml) → [`src/engine/`](src/engine) |
| + | **Evidence base** | [evidence matrix](docs/generated/evidence-matrix.md), [references](docs/generated/references.md) | [`content/references.yaml`](content/references.yaml) |

## What's in v0.2.0

- **52 scored statements + 1 descriptive** (≈ 9 min), including MBTI-style either/or questions and an "ideal surroundings" section (light, sound, temperature). There is also an optional 90-second reaction game that feeds Focus style.
- **Evidence on every item:** a level (*established* 28, *emerging* 25), a one-line basis and citations. **The level sets the scoring weight** (1 / 0.5 / 0). Humidity is scored at *emerging* weight, based on thermal-comfort research.
- **60 references; all 55 DOIs verified against Crossref** (`npm run verify-refs`).
- **Fully traceable reports:** item → keyed value → weight → angle score → letter → type, all shown on the results page.
- **Response-quality checks:** attention checks, consistency pairs, straight-lining, speed.
- Accessible: Atkinson Hyperlegible typeface, text size and spacing controls, dark mode, keyboard answering (1-5), mobile layout. Answers never leave the browser.

| Four angles | Sensory map & extra angles | Ideal surroundings |
|---|---|---|
| <img src="docs/images/results-angles.png" alt="Four angle bars with strengths, watch-outs and tips" width="300"> | <img src="docs/images/results-sensory.png" alt="Extra angles and the five-channel sensory map" width="300"> | <img src="docs/images/results-surroundings.png" alt="Ideal surroundings cards for sound, light, touch, smell, climate, pace, people, plans, timing" width="300"> |

## Quick start

```bash
npm install
```

```bash
npm run dev
```

Pages: `#/` start · `#/test` · `#/results` · `#/types` (all 16 types) · `#/method` (everything rendered from the YAML files) · `#/lab` (move angle scores, preview any type's report).

## The iteration loop

```mermaid
flowchart LR
  G[Guidelines] --> C[Edit content/*.yaml]
  C --> V[npm run validate]
  V --> R[npm run verify-refs]
  R --> S[npm run simulate]
  S --> P[Expert review →<br/>cognitive interviews →<br/>pilot]
  P --> A[npm run analyze]
  A --> C
```

| Command | What it does |
|---|---|
| `npm run validate` | Checks the guideline rules: coverage, pole balance, wording, evidence levels, citation integrity, all 16 codes mapped exactly once, families and versions. Blocks the build on errors. |
| `npm run verify-refs` | Checks every DOI against Crossref → `reports/reference-verification.md`. Behind an HTTPS proxy, run it with `NODE_USE_ENV_PROXY=1`. |
| `npm run simulate` | Code recovery, **retest stability of the code**, and validity-rule checks on synthetic respondents → `reports/simulation-report.md` |
| `npm run analyze -- <folder>` | Pilot item analysis (α, item-total r, inter-correlations, type distribution, scores by self-reported neurodivergence) → `reports/item-analysis.md` |
| `npm run docs` | Regenerates `docs/generated/`; CI fails if it's stale. |
| `npm test` | 22 unit tests for the scoring engine. |
| `npm run build` | validate → type-check → production build. |

**Current results:** 0 validator errors and 0 warnings · 55/55 DOIs verified · 96 % simulated code recovery · retest: 47 % same full code overall, 79 % when no angle is balanced, 81-85 % same letter per angle · 22/22 tests passing.

## Project layout

```
content/            ← the test (YAML, versioned): test-set, type-set, scoring, references
docs/               ← the three documents + generated evidence matrix & bibliography
src/engine/         ← pure TypeScript scoring engine (shared by the app and scripts)
src/app/            ← React frontend (pages, angle bars, sensory map, mascots, type card)
scripts/            ← validate, verify-refs, simulate, analyze, build-docs
reports/            ← generated verification and simulation reports
research/responses/ ← put pilot exports here (git-ignored; never commit)
```

## Deployment

Every push to `main` runs CI (validate, tests, simulation, docs freshness, build) and deploys to GitHub Pages.

## Roadmap to a trustworthy v1

See [guidelines §9](docs/01-question-bank-design-guidelines.md#9-validation-roadmap):

1. Expert content review
2. Cognitive interviews
3. Pilot, n ≥ 300 (α/ω ≥ .70, 7-factor structure, independent axes)
4. Convergent validity (HSPS, AASP, BSSS, ECS, IUS-12, MCTQ, MAIA, MWQ)
5. Test-retest (≥ 80 % same letter per axis)
6. Norms and type base-rates

Ethics approval is required before collecting participant data.

<sub>v0.1.0 (a neurodivergent-condition screener with 10 prototype types) is preserved in git history.</sub>

// Typed shapes of the content files (content/*.yaml) and of engine outputs.

export type Keying = 'forward' | 'reverse';
export type ItemStatus = 'draft' | 'pilot' | 'validated' | 'retired';
export type ItemFormat = 'likert' | 'bipolar' | 'choice' | 'image_choice';
export type EvidenceLevel = 'established' | 'emerging' | 'exploratory';

export interface ChangelogEntry {
  version: string;
  date: string;
  summary: string;
}

export interface Evidence {
  level: EvidenceLevel;
  refs: string[];
  basis: string;
}

// ---------------------------------------------------------------- test set
export interface Pole {
  /** one letter, used in the type code (required for axes) */
  letter?: string;
  name: string;
  short: string;
  description: string;
  strengths: string[];
  watch_outs: string[];
  tips: string[];
}

export interface Channel {
  id: string;
  name: string;
  icon: string;
  /** environment tips: high = toward the first pole, low = toward the second */
  tips: { high: string; low: string };
}

/**
 * A bipolar dimension. Scores run 0-100 toward the FIRST pole
 * (100 = fully first pole, 0 = fully second pole, 50 = midpoint).
 * role "axis": part of the type code; role "angle": shown alongside it.
 */
export interface Dimension {
  id: string;
  /** which profile the angle belongs to; each module has its own code (default: core) */
  module?: 'core' | 'light';
  role: 'axis' | 'angle';
  name: string;
  question: string;
  construct: string;
  refs: string[];
  poles: [Pole, Pole];
  channels?: Channel[];
}

/** Parameters of a rendered picture option (see src/app/components/LightScene.tsx). */
export interface SceneSpec {
  scene: 'room' | 'desk' | 'lamp' | 'window' | 'screen';
  /** colour temperature of the light in kelvin */
  cct?: number;
  /** brightness step: 0 = dim, 1 = medium, 2 = bright (equal perceived steps) */
  level?: number;
  /** variant within the scene (e.g. lamp type, window treatment, screen mode) */
  variant?: string;
}

export interface ChoiceOption {
  label: string;
  /** keyed value (on the response scale, toward the first pole) per dimension */
  scores: Record<string, number>;
  /** image_choice only: the picture to render */
  image?: SceneSpec;
}

export interface Item {
  id: string;
  section: string;
  format?: ItemFormat; // default 'likert'
  /** likert/bipolar: the dimension scored. Omitted = descriptive only. */
  dimension?: string;
  /** forward = agreeing (or a higher value) moves toward the dimension's FIRST pole */
  keyed?: Keying;
  /** sub-score within the dimension (e.g. sound, light) */
  channel?: string;
  text: string;
  poles?: [string, string];
  options?: ChoiceOption[];
  topic?: string;
  icon?: string;
  facet: string;
  evidence: Evidence;
  rationale: string;
  status: ItemStatus;
  weight?: number;
}

export interface Section {
  id: string;
  title: string;
  intro: string;
  order: 'interleaved' | 'as_listed';
  attention_checks: boolean;
  /** overrides presentation.items_per_page for this section (e.g. 1 for picture items) */
  items_per_page?: number;
}

export interface AttentionCheck {
  id: string;
  text: string;
  expected_value: number;
}

export interface GoNoGoParams {
  practice_trials: number;
  trials: number;
  nogo_ratio: number;
  stimulus_ms: number;
  response_window_ms: number;
  isi_ms: [number, number];
  anticipation_ms: number;
  seed: number;
}

export interface TaskDef {
  id: string;
  type: 'go_nogo';
  name: string;
  status: string;
  optional: boolean;
  description: string;
  refs: string[];
  params: GoNoGoParams;
  metrics: { id: string; description: string }[];
}

export interface TestSet {
  meta: {
    id: string;
    title: string;
    subtitle: string;
    version: string;
    status: string;
    language: string;
    min_age: number;
    estimated_minutes: number;
    guidelines_version: string;
    changelog: ChangelogEntry[];
  };
  presentation: {
    items_per_page: number;
    shuffle_seed: number;
    allow_back: boolean;
    allow_skip_item: boolean;
  };
  sections: Section[];
  response_scale: {
    type: 'likert';
    points: number;
    values: number[];
    labels: string[];
    instruction: string;
  };
  dimensions: Dimension[];
  items: Item[];
  attention_checks: AttentionCheck[];
  tasks: TaskDef[];
}

// ---------------------------------------------------------------- type set
export interface Palette {
  primary: string;
  secondary: string;
  background: string;
  ink: string;
}

export interface Family {
  id: string;
  name: string;
  /** the letters (per axis) that define the family */
  letters: Record<string, string>;
  mascot: string;
  description: string;
  refs: string[];
}

export interface TypeDef {
  id: string;
  /** letter code, one letter per axis in scoring.type_code.axes order */
  code: string;
  family: string;
  name: string;
  palette: Palette;
  tagline: string;
  summary: string;
  refs: string[];
  /** optional override of the family mascot */
  mascot?: string;
}

export interface LightTypeDef {
  id: string;
  /** letter code, one letter per axis in scoring.light_code.axes order */
  code: string;
  name: string;
  emblem: string;
  palette: Palette;
  tagline: string;
  summary: string;
  /** practical lighting set-up */
  setup: { home: string; work: string; screens: string };
  refs: string[];
}

export interface TypeSet {
  meta: {
    version: string;
    status: string;
    test_set_version: string;
    changelog: ChangelogEntry[];
  };
  families: Family[];
  types: TypeDef[];
  light_types: LightTypeDef[];
  palette_rules: import('./palette').PaletteRules;
}

// ---------------------------------------------------------------- scoring
export interface CodeConfig {
  method: 'axis_letters';
  axes: string[];
  midpoint: number;
  borderline_clarity: number;
  clarity_bands: Band[];
  refs: string[];
}

export interface Band {
  id: string;
  label: string;
  min: number;
}

export interface TaskContribution {
  task: string;
  metric: string;
  dimension: string;
  weight: number;
  from: [number, number];
}

export interface ScoringConfig {
  meta: {
    version: string;
    status: string;
    test_set_version: string;
    type_set_version: string;
    changelog: ChangelogEntry[];
  };
  dimension_scoring: {
    method: 'keyed_mean';
    evidence_weights: Record<EvidenceLevel, number>;
    min_answered_ratio: number;
    decimals: number;
  };
  channel_scoring: { min_items: number };
  task_integration: {
    enabled: boolean;
    refs: string[];
    contributions: TaskContribution[];
    min_valid_go_trials: number;
  };
  type_code: CodeConfig;
  light_code: CodeConfig;
  channel_bands: Band[];
  support_note: {
    channel_dimensions: string[];
    min_axis_score: Record<string, number>;
    min_channels_high: number;
    channel_high_score: number;
    text: string;
  };
  norms: {
    status: string;
    sample: unknown;
    dimensions: Record<string, { mean: number; sd: number }>;
  };
  validity: {
    refs: string[];
    attention_checks: { caution_if_failed: number; invalid_if_failed: number };
    consistency_pairs: {
      pairs: [string, string][];
      flag_if_keyed_gap_at_least: number;
      caution_if_flagged: number;
      invalid_if_flagged: number;
    };
    straightlining: { max_identical_run: number; min_response_sd: number };
    speed: {
      caution_median_seconds_per_item: number;
      invalid_median_seconds_per_item: number;
    };
  };
}

// ---------------------------------------------------------------- references
export interface Reference {
  key: string;
  type: 'article' | 'book' | 'web';
  authors: string;
  year: number;
  title: string;
  container?: string;
  volume?: number | string;
  issue?: number | string;
  pages?: string;
  publisher?: string;
  doi?: string;
  url?: string;
  supports: string;
}

export interface References {
  meta: { version: string; style: string };
  references: Reference[];
}

export interface Content {
  testSet: TestSet;
  typeSet: TypeSet;
  scoring: ScoringConfig;
  references: References;
}

// ---------------------------------------------------------------- session & results
/** Answers keyed by item or attention-check id. Value is on the response scale (or option index). */
export type Responses = Record<string, number>;
/** Milliseconds spent on each item, keyed by item id. */
export type Timings = Record<string, number>;

export interface GoNoGoMetrics {
  commission_rate: number;
  omission_rate: number;
  rt_mean_ms: number;
  rt_cv: number;
  valid_go_trials: number;
  go_trials: number;
  nogo_trials: number;
}

export type TaskResults = Record<string, GoNoGoMetrics | undefined>;

export interface Session {
  responses: Responses;
  timings?: Timings;
  presentedOrder?: string[];
  tasks?: TaskResults;
}

export interface ItemTrace {
  itemId: string;
  format: ItemFormat;
  channel?: string;
  raw: number | null;
  keyed: number | null;
  keying: Keying | 'option';
  weight: number;
  evidence: EvidenceLevel;
}

export interface TaskTrace {
  task: string;
  metric: string;
  value: number;
  taskScore: number;
  weight: number;
}

export interface ChannelScore {
  channelId: string;
  score: number | null;
  band: Band | null;
  answered: number;
}

export interface DimensionScore {
  dimensionId: string;
  /** 0-100 toward the first pole */
  questionnaireScore: number | null;
  score: number | null;
  /** index of the pole the person leans toward (0 or 1), null if no data */
  leaning: 0 | 1 | null;
  /** 0-100: how far from the midpoint (|score - 50| x 2) */
  clarity: number | null;
  clarityBand: Band | null;
  borderline: boolean;
  answered: number;
  total: number;
  sufficient: boolean;
  percentile: number | null;
  items: ItemTrace[];
  channels: ChannelScore[];
  taskContributions: TaskTrace[];
}

export interface AxisLetter {
  dimensionId: string;
  letter: string;
  poleIndex: 0 | 1;
  clarity: number;
  borderline: boolean;
}

export interface Classification {
  /** e.g. "FQAR" */
  code: string;
  /** code with borderline letters in lower case, e.g. "FqAR" */
  displayCode: string;
  letters: AxisLetter[];
  typeId: string | null;
  familyId: string | null;
  /** the type you'd get if your least-clear axis flipped */
  neighbourTypeId: string | null;
  neighbourAxis: string | null;
  borderlineCount: number;
  confidence: { id: string; label: string };
  supportNote: boolean;
}

export type ValidityStatus = 'ok' | 'caution' | 'invalid';

export interface ValidityRuleResult {
  rule: string;
  status: ValidityStatus;
  detail: string;
}

export interface Validity {
  status: ValidityStatus;
  rules: ValidityRuleResult[];
}

export interface Report {
  generatedAt: string;
  versions: { testSet: string; typeSet: string; scoring: string };
  dimensions: DimensionScore[];
  classification: Classification;
  /** light profile code (scoring.light_code) */
  light: Classification;
  validity: Validity;
  tasksCompleted: string[];
}

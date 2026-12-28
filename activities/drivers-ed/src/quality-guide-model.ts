export interface QualityGuideEntry {
  readonly id: string;
  readonly name: string;
  readonly parent?: string;
  readonly definition: string;
  readonly related: readonly string[];
  readonly context?: string;
  readonly lesson?: {
    readonly stakeholder: string;
    readonly requirement: string;
    readonly distinction: string;
    readonly questions: readonly string[];
    readonly scenario: {
      readonly source: string;
      readonly stimulus: string;
      readonly environment: string;
      readonly artifact: string;
      readonly response: string;
      readonly measure: string;
    };
    readonly architecture: string;
    readonly tradeoff: string;
  };
}

export interface QualityGuideContent {
  readonly version: string;
  readonly entries: readonly QualityGuideEntry[];
  readonly sources: readonly { readonly name: string; readonly url: string }[];
}

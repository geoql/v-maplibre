import type { PackageManagerId } from '~/types/analytics';

export interface Example {
  title: string;
  description: string;
  href: string;
  icon: string;
  badge?: string;
  /**
   * Optional grouping label used by `ExamplesIndexSection` to render sub-headers
   * within a category (e.g. "Maritime", "Air", "Land" inside Defense & C4ISR).
   * Examples that omit `subsection` render under an implicit "General" group
   * when ANY sibling in the same category declares a subsection.
   */
  subsection?: string;
}

export interface ExampleCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  examples: Example[];
  /**
   * Optional explicit subsection display order. If omitted, subsections are
   * rendered in first-seen order from the `examples` array.
   */
  subsectionOrder?: string[];
}

export interface ExampleSubsection {
  /** Display label, e.g. "Maritime". `null` means the implicit "Other" group. */
  label: string | null;
  examples: Example[];
}

export interface PackageManager {
  id: PackageManagerId;
  label: string;
  prefix: string;
}

/** Props for the collapsible docs sections beside each example's live map. */
export interface ExampleDocsSectionsProps {
  /** Dedented Vue source of the example (the Usage snippet). */
  code: string;
  /** Shiki HTML for `code`; empty on the server and until Shiki loads. */
  highlightedHtml: string;
  /** Code panel height cap: `lg` in the desktop side panel, `sm` in the mobile sheet. */
  size?: 'sm' | 'lg';
}

/** Props of `example-docs-sections/Usage.vue`. */
export interface ExampleDocsSectionsUsageProps {
  /** Dedented Vue source of the example (the Usage snippet). */
  code: string;
  /** Shiki HTML for `code`; empty on the server and until Shiki loads. */
  highlightedHtml: string;
  /** Code panel height cap: `lg` in the desktop side panel, `sm` in the mobile sheet. */
  size: 'sm' | 'lg';
  /** Whether the source was just copied, so the button shows a check. */
  copied: boolean;
}

/** Events of `example-docs-sections/Usage.vue`. */
export interface ExampleDocsSectionsUsageEmits {
  copy: [];
}

/** Props of `example-docs-sections/Components.vue`. */
export interface ExampleDocsSectionsComponentsProps {
  components: ExampleComponentRef[];
}

/** One `@geoql/v-maplibre` component an example imports, with its entry point. */
export interface ExampleComponentRef {
  name: string;
  /** Import path, e.g. `@geoql/v-maplibre` or `@geoql/v-maplibre/lidar`. */
  from: string;
}

/** Props for the live preview at the top of each /examples gallery card. */
export interface ExamplePreviewProps {
  /** Example route, e.g. `/examples/deckgl-arc`. Keys the live slot and the page module. */
  href: string;
  /** Iconify name shown until the preview gets a live slot (and on the server). */
  icon: string;
}

/** Props of `examples/index/Card.vue`. */
export interface ExampleCardProps {
  example: Example;
  /** Bento tiles span 2×2 grid cells and use a taller preview. */
  size?: 'sm' | 'lg';
}

/** Props of `examples/index/Filters.vue`. */
export interface ExampleFiltersProps {
  chips: { id: string; title: string; count: number }[];
  matchCount: number;
}

/** Props of `examples/index/Featured.vue`. */
export interface ExampleFeaturedProps {
  examples: Example[];
}

/** Props of `examples/index/Section.vue`. */
export interface ExampleSectionProps {
  category: ExampleCategory;
}

/** Props of `example-navigation/PrevCard.vue`. */
export interface ExampleNavigationPrevCardProps {
  example: Example;
}

/** Props of `example-navigation/NextCard.vue`. */
export interface ExampleNavigationNextCardProps {
  example: Example;
}

/** Props of `examples/index/Header.vue`. */
export interface ExampleHeaderProps {
  totalExamples: number;
}

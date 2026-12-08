import type { ComponentDemoProps } from '~/types/components';

// Strip the common leading whitespace from a template-literal code block.
// Example pages embed `codeExample` inside `<script setup>` template literals,
// so the FIRST line typically starts at column 0 (immediately after the
// opening backtick) while subsequent lines carry the surrounding source
// file's indentation (often 16+ spaces). Standard min-indent dedent fails
// because line 0 collapses minIndent to 0. We ignore line 0 when computing
// the min indent — mirroring the `outdent`/`dedent-js` convention.
function dedent(src: string | undefined): string {
  if (!src) return '';
  const lines = src.replace(/^\n+|\s+$/g, '').split('\n');
  let minIndent = Infinity;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.trim() === '') continue;
    const match = line.match(/^[ \t]*/);
    if (match) minIndent = Math.min(minIndent, match[0].length);
    if (minIndent === 0) break;
  }
  if (!Number.isFinite(minIndent) || minIndent === 0) return lines.join('\n');
  return lines.map((l, i) => (i === 0 ? l : l.slice(minIndent))).join('\n');
}

/** Code dedent, gallery-preview mode and Shiki highlighting for `ComponentDemo`. */
export function useComponentDemo(props: ComponentDemoProps) {
  const dedentedCode = computed(() => dedent(props.code));

  // Inside an /examples gallery card only the map renders.
  const isPreview = inject(GALLERY_PREVIEW_KEY, false);

  // The example's source as SoftwareSourceCode, so search and answer engines
  // can cite the snippet itself (WebPage + breadcrumb come from usePageGeo).
  if (!isPreview && props.code && props.title) {
    const route = useRoute();
    useSchemaOrg([
      {
        '@type': 'SoftwareSourceCode',
        name: props.title,
        description: props.description,
        codeSampleType: 'full solution',
        programmingLanguage: ['Vue', 'TypeScript'],
        runtimePlatform: 'Web browser',
        targetProduct: {
          '@type': 'SoftwareApplication',
          name: '@geoql/v-maplibre',
        },
        codeRepository: 'https://github.com/geoql/v-maplibre',
        url: `https://mapcn-vue.geoql.in${route.path}`,
        text: dedentedCode.value,
      },
    ]);
  }

  const langRef = computed(() => 'vue');
  // Previews show no code, so they never load Shiki.
  const { highlightedHtml } = useShiki(
    computed(() => (isPreview ? '' : dedentedCode.value)),
    langRef,
  );

  return { isPreview, dedentedCode, highlightedHtml };
}

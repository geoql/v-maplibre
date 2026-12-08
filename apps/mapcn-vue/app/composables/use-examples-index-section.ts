import type {
  Example,
  ExampleCategory,
  ExampleSubsection,
} from '~/types/examples';
import { useClipboard } from '@vueuse/core';
import { slugify } from '#shell/lib/utils';

/** Grouping, anchors and copy-link state for one examples index section. */
export function useExamplesIndexSection(category: () => ExampleCategory) {
  const router = useRouter();
  const requestUrl = useRequestURL();
  const { copy } = useClipboard();

  const categorySlug = computed(() => slugify(category().title));

  const grouped = computed<ExampleSubsection[]>(() => {
    const examples = category().examples;
    const hasSubsections = examples.some(
      (e) => typeof e.subsection === 'string' && e.subsection.length > 0,
    );

    if (!hasSubsections) {
      return [{ label: null, examples }];
    }

    const buckets = new Map<string, Example[]>();
    const seenOrder: string[] = [];
    const others: Example[] = [];

    for (const example of examples) {
      const key = example.subsection;
      if (typeof key === 'string' && key.length > 0) {
        if (!buckets.has(key)) {
          buckets.set(key, []);
          seenOrder.push(key);
        }
        buckets.get(key)!.push(example);
      } else {
        others.push(example);
      }
    }

    const order = category().subsectionOrder ?? seenOrder;
    const sorted = [...order, ...seenOrder.filter((k) => !order.includes(k))];

    const result: ExampleSubsection[] = sorted
      .filter((label) => buckets.has(label))
      .map((label) => ({ label, examples: buckets.get(label)! }));

    if (others.length > 0) {
      result.push({ label: 'Other', examples: others });
    }

    return result;
  });

  function subsectionId(label: string): string {
    return `${categorySlug.value}-${slugify(label)}`;
  }

  function copyAnchor(id: string): void {
    void router.push({ hash: `#${id}` });
    void copy(`${requestUrl.origin}${requestUrl.pathname}#${id}`);
  }

  return { categorySlug, grouped, subsectionId, copyAnchor };
}

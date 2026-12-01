import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { useTranslation } from 'react-i18next';
import type { MDXComponents, MDXProps } from 'mdx/types';
import { normalizeLanguage, type Language } from '../lib/languages';

type MdxModule = { default: ComponentType<MDXProps> };

// Lazy-loaded MDX per language, falling back to English when a translation is
// not yet available. No other page in web/src/pages/ is lazy-loaded today, but
// the main chunk already exceeds Vite's 1500 kB warning limit — keeping long
// static prose in a separate async chunk avoids growing the main bundle.
const HELP: Partial<Record<Language, () => Promise<MdxModule>>> = {
  en: () => import('../content/help/en.mdx'),
  // bg, es, de, ru, fr, uk — added by translators
} as const;

const lazyHelpCache = new Map<Language, LazyExoticComponent<ComponentType<MDXProps>>>();

function getHelpComponent(lang: Language): LazyExoticComponent<ComponentType<MDXProps>> {
  const resolved: Language = HELP[lang] ? lang : 'en';
  let Comp = lazyHelpCache.get(resolved);
  if (!Comp) {
    const loader = HELP[resolved] ?? HELP.en!;
    Comp = lazy(loader);
    lazyHelpCache.set(resolved, Comp);
  }
  return Comp;
}

// Styled with the same utility classes as web/src/lib/markdown.ts (no
// @tailwindcss/typography plugin in this project).
const mdxComponents: MDXComponents = {
  h1: (p) => <h1 className="page-h1 mb-2" {...p} />,
  h2: (p) => <h2 className="mt-6 mb-2 text-lg font-semibold" {...p} />,
  p:  (p) => <p className="mb-2 leading-relaxed" {...p} />,
  ul: (p) => <ul className="ml-5 list-disc space-y-1 mb-2" {...p} />,
  ol: (p) => <ol className="ml-5 list-decimal space-y-1 mb-2" {...p} />,
  pre: (p) => <pre className="mb-2 overflow-x-auto rounded-lg bg-ink-100 p-3 text-[12px] dark:bg-ink-700" {...p} />,
  code: (p) => <code className="rounded bg-ink-100 px-1 py-0.5 text-[12px] dark:bg-ink-700" {...p} />,
  a:  (p) => <a className="text-accent-600 underline dark:text-green-400" target="_blank" rel="noopener noreferrer" {...p} />,
};

export default function Help() {
  const { t, i18n } = useTranslation();
  const lang = normalizeLanguage(i18n.language);
  const Content = getHelpComponent(lang);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="page-h1">{t('help.title')}</h1>
        <p className="page-sub">{t('help.subtitle')}</p>
      </header>
      <article className="card p-5 text-sm sm:p-6">
        <Suspense fallback={<div className="text-ink-500">{t('common.loading')}</div>}>
          <Content components={mdxComponents} />
        </Suspense>
      </article>
    </div>
  );
}

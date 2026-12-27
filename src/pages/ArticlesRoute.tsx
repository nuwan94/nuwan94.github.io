import { lazy, Suspense } from 'react';
import { loadArticles, loaded } from './loadArticles';

// Loaded on demand: the Markdown renderer isn't needed anywhere else.
const Lazy = lazy(() => loadArticles().then((m) => ({ default: m.Articles })));

export function ArticlesRoute() {
  if (loaded.Articles) return <loaded.Articles />;
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <Lazy />
    </Suspense>
  );
}

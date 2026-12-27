import type { ComponentType } from 'react';

export const loadArticles = () => import('@/pages/Articles');

export const loaded: { Articles: ComponentType | null } = { Articles: null };

// Loads the articles before the first render, so a visit that starts on one
// doesn't blank the text already in the page.
export const preloadArticles = async () => {
  loaded.Articles = (await loadArticles()).Articles;
};

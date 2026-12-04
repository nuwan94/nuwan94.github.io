import { art } from '@/data/art';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const preload = (src?: string) =>
  new Promise<void>((resolve) => {
    if (!src) return resolve();
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });

// Runs the loading screen from index.html: a short minimum delay while the
// fonts and the Profile art load, then a fade. `intro` on <html> plays the
// Profile page's intro as the loader fades; it is removed once that's done
// so later visits to the Profile don't replay it.
export async function boot() {
  const root = document.documentElement;
  const el = document.getElementById('boot');
  if (!el) return;

  const minimum = 1800;
  el.style.setProperty('--boot-ms', `${minimum}ms`);

  const ready = Promise.all([
    document.fonts?.ready,
    ...['city-bg', 'hero-portrait', 'player-full', 'avatar'].map((name) => preload(art(name))),
  ]);
  // On a slow connection, show the site after 6s anyway.
  await Promise.race([Promise.all([ready, sleep(minimum)]), sleep(6000)]);

  el.classList.add('ready');
  await sleep(250);
  el.classList.add('done');
  root.classList.add('intro');
  setTimeout(() => el.remove(), 600);
  setTimeout(() => root.classList.remove('intro'), 3500);
}

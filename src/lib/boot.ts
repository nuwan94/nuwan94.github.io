import { art } from '@/data/art';

const tips = [
  'Press <b>Q</b> and <b>E</b> to switch menu tabs.',
  'Press <b>M</b> to turn sound effects on or off.',
  'Open any project for the <b>full case study</b>: what it does, the stack and a demo.',
  'The CV is one click away: look for the big <b>Download CV</b> bar.',
  '5+ years across <b>Cut+Dry</b>, <b>Sysco LABS</b> and <b>Zone24x7</b>.',
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const loadImage = (src?: string) =>
  new Promise<void>((resolve) => {
    if (!src) return resolve();
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });

// Fills the loading screen from index.html with a random tip, waits for the
// fonts and the profile art (capped at 4s), then fades it out. The screen is
// held a moment on the first visit of a session so it reads as intentional.
export async function boot() {
  const el = document.getElementById('boot');
  if (!el) return;
  const tip = el.querySelector('.boot-tip');
  if (tip) tip.innerHTML = `TIP: ${tips[Math.floor(Math.random() * tips.length)]}`;

  const start = performance.now();
  let firstVisit = true;
  try {
    firstVisit = !sessionStorage.getItem('nuwan.booted');
    sessionStorage.setItem('nuwan.booted', '1');
  } catch {
    // storage blocked: treat as a first visit
  }

  const art$ = ['hero-portrait', 'player-full', 'avatar', 'city-bg'].map((n) => loadImage(art(n)));
  await Promise.race([Promise.all([document.fonts?.ready, ...art$]), sleep(4000)]);

  const hold = (firstVisit ? 1100 : 250) - (performance.now() - start);
  if (hold > 0) await sleep(hold);
  el.classList.add('done');
  setTimeout(() => el.remove(), 600);
}

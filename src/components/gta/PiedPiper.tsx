import { useEffect, useState } from 'react';
import { sfx } from '@/lib/sfx';

// Easter egg: typing "piedpiper" or the Konami code anywhere toggles Pied Piper
// mode, a green re-colour of the whole site (a nod to Silicon Valley).
const WORD = 'piedpiper'.split('');
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
const KEY = 'piedpiper';

const apply = (on: boolean) => document.documentElement.classList.toggle('piedpiper', on);

export function PiedPiper() {
  const [toast, setToast] = useState<{ on: boolean; id: number } | null>(null);

  useEffect(() => {
    const on = sessionStorage.getItem(KEY) === 'on';
    apply(on);
    console.log(
      '%cPsst… type "piedpiper" anywhere on the site. Or try the Konami code.',
      'color:#3bb54a;font-weight:700',
    );

    let typed: string[] = [];
    const ends = (seq: string[]) => seq.every((k, i) => typed[typed.length - seq.length + i] === k);
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      typed = [...typed, e.key.toLowerCase()].slice(-KONAMI.length);
      // Halfway through "piedpiper", keep the E presses from switching tabs.
      const sofar = typed.join('');
      const partial = WORD.some((_, i) => i >= 2 && sofar.endsWith(WORD.slice(0, i + 1).join('')));
      if (partial && e.key.toLowerCase() === 'e') e.stopImmediatePropagation();
      if (ends(WORD) || ends(KONAMI)) {
        typed = [];
        const next = !document.documentElement.classList.contains('piedpiper');
        apply(next);
        sessionStorage.setItem(KEY, next ? 'on' : 'off');
        sfx.play(next ? 'confirm' : 'off');
        setToast({ on: next, id: Date.now() });
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  return (
    <div key={toast.id} className="pp-toast" role="status">
      {toast.on ? (
        <>
          <b>Middle-out compression enabled</b>
          <small>Weissman score: 5.2 · type it again to switch back</small>
        </>
      ) : (
        <>
          <b>Pied Piper mode off</b>
          <small>Back to the usual colours</small>
        </>
      )}
    </div>
  );
}

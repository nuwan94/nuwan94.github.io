import { useEffect } from 'react';
import { sfx } from '@/lib/sfx';

const INTERACTIVE = 'a[href], button, [role="button"]';

// Site-wide UI feedback, by event delegation: a tick when the mouse moves onto
// something clickable, a blip (or whoosh / chime) on click, and a small
// hexagon burst where the mouse is pressed.
export function useUiFx() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let hovered: Element | null = null;
    let lastTick = 0;

    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = (e.target as Element).closest?.(INTERACTIVE) ?? null;
      if (el === hovered) return;
      hovered = el;
      const now = performance.now();
      if (el && now - lastTick > 45) {
        lastTick = now;
        sfx.play('tick');
      }
    };

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.(INTERACTIVE);
      if (!el || el.closest('[data-sfx="none"]')) return;
      if (el.hasAttribute('download')) sfx.play('confirm');
      else if (el.closest('.tabs')) sfx.play('whoosh');
      else sfx.play('select');
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || reduced.matches) return;
      const burst = document.createElement('span');
      burst.className = 'burst';
      burst.style.left = `${e.clientX}px`;
      burst.style.top = `${e.clientY}px`;
      burst.addEventListener('animationend', () => burst.remove());
      (document.querySelector('.gta') ?? document.body).appendChild(burst);
    };

    document.addEventListener('pointerover', onOver);
    document.addEventListener('click', onClick);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('click', onClick);
      document.removeEventListener('pointerdown', onDown);
    };
  }, []);
}

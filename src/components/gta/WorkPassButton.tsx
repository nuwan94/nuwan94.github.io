import { lazy, Suspense, useState } from 'react';

// The salary tables are only downloaded when someone opens the check.
const WorkPass = lazy(() => import('./WorkPass').then((m) => ({ default: m.WorkPass })));

export function WorkPassButton({
  className,
  title,
  children,
}: {
  className: string;
  title?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} title={title} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <Suspense fallback={null}>
          <WorkPass onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}

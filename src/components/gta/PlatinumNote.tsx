import { useState, type FormEvent } from 'react';
import { progress } from '@/lib/progress';
import { sfx } from '@/lib/sfx';
import { track } from '@/lib/track';

const SENT = 'feedback-sent';

// Shown inside the Trophies popup once Platinum is earned: an optional note.
// Everything is optional and goes to my analytics as one event, nowhere else.
export function PlatinumNote({ sent }: { sent: boolean }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ message: '', name: '', role: '', contact: '' });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = (v: string, n: number) => v.trim().slice(0, n);
    const data: Record<string, string> = {};
    const entries: [string, string, number][] = [
      ['message', f.message, 450],
      ['name', f.name, 80],
      ['role', f.role, 100],
      ['contact', f.contact, 120],
    ];
    entries.forEach(([k, v, n]) => clean(v, n) && (data[k] = clean(v, n)));
    track('platinum-message', data);
    progress.once(SENT);
    sfx.play('confirm');
    setOpen(false);
  };

  if (sent)
    return (
      <div className="plat plat-done" role="status">
        <b>Message sent</b>
        <p>Thank you. I read every one.</p>
      </div>
    );

  return (
    <div className="plat">
      <b>You got everything</b>
      <p>I'd love to hear what you thought, or how to reach you. Every field is optional.</p>
      {open ? (
        <form onSubmit={submit}>
          <label>
            Message
            <textarea
              value={f.message}
              onChange={set('message')}
              maxLength={450}
              rows={3}
              placeholder="What did you think?"
            />
          </label>
          <div className="plat-row">
            <label>
              Name
              <input value={f.name} onChange={set('name')} maxLength={80} autoComplete="name" />
            </label>
            <label>
              Role or company
              <input value={f.role} onChange={set('role')} maxLength={100} autoComplete="organization" />
            </label>
          </div>
          <label>
            Email or other way to reach you
            <input value={f.contact} onChange={set('contact')} maxLength={120} autoComplete="email" />
          </label>
          <small>Sent to my site analytics so I can read it. Please don't include anything sensitive.</small>
          <div className="plat-actions">
            <button type="submit" className="plat-send" disabled={!Object.values(f).some((v) => v.trim())}>
              Send
            </button>
            <button type="button" onClick={() => setOpen(false)}>
              Not now
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className="plat-send" onClick={() => setOpen(true)}>
          Leave a message
        </button>
      )}
    </div>
  );
}

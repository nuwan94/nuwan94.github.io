import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, IdCard, Target, UserRoundSearch } from 'lucide-react';
import { art } from '@/data/art';
import { contactLinks, isExternal } from '@/data/links';
import { formatMyTime, MY_CITY, statusAt, statusLabel } from '@/lib/mytime';
import { sfx } from '@/lib/sfx';
import { track } from '@/lib/track';
import { BookCallButton } from './BookCall';
import { FitCheck } from './FitCheck';
import { useNow } from './nav';
import { WorkPassButton } from './WorkPassButton';

const linkFor = (label: string) => contactLinks.find((l) => l.label === label)!.href;

// Quick replies: each one writes the visitor's first message for them.
const topics = [
  {
    id: 'hiring',
    label: 'I’m hiring',
    subject: 'Opportunity for you',
    message:
      'Hi Nuwan, I found your site and I’m hiring for a role that could suit you. Are you free for a quick chat?',
  },
  {
    id: 'project',
    label: 'I have a project',
    subject: 'Project enquiry',
    message: 'Hi Nuwan, I found your site and I have a project you might be able to help with. Can we talk about it?',
  },
  {
    id: 'hello',
    label: 'Just saying hi',
    subject: 'Hello from your site',
    message: 'Hi Nuwan, I just had a look around your site and wanted to say hi!',
  },
];

// The in-game phone on the Contact screen: apps open each way to reach me and
// the tools for hiring me, and a quick reply drafts a message to send by WhatsApp or email. Nothing is sent
// until the visitor presses send in their own app.
export function ContactPhone() {
  const [picked, setPicked] = useState<(typeof topics)[number] | null>(null);
  const [fit, setFit] = useState(false);
  const now = useNow(30_000);
  const status = statusAt(now);

  const text = encodeURIComponent(picked?.message ?? '');
  const whatsapp = `${linkFor('WhatsApp')}?text=${text}`;
  const email = `${linkFor('Email')}?subject=${encodeURIComponent(picked?.subject ?? '')}&body=${text}`;

  return (
    <section className="cphone" aria-label="Message Nuwan">
      <div className="cp-bar">
        <b>{formatMyTime(now, { hour: 'numeric', minute: '2-digit' })}</b>
        <span>{MY_CITY}</span>
      </div>
      <div className="cp-who">
        <img className="cp-face" src={art('avatar-small')} alt="" />
        <div>
          <h3>Nuwan Alawatta</h3>
          <span className={`presence ${status}`}>
            <i aria-hidden />
            {statusLabel[status]}
          </span>
        </div>
      </div>

      <div className="cp-apps">
        {[...contactLinks].reverse().map(({ label, href, display, Icon }) => (
          <a
            key={label}
            className={label.toLowerCase()}
            href={href}
            title={display}
            target={isExternal(href) ? '_blank' : undefined}
            rel={isExternal(href) ? 'noreferrer' : undefined}
          >
            <span>
              <Icon width={26} height={26} />
            </span>
            {label}
          </a>
        ))}
        <BookCallButton className="call" title="Book a 15 or 30 minute call">
          <span>
            <CalendarDays size={26} />
          </span>
          Book a call
        </BookCallButton>
        <button
          type="button"
          className="fitcheck"
          title="Is it a fit? Three quick questions"
          onClick={() => setFit(true)}
        >
          <span>
            <Target size={26} />
          </span>
          Fit check
        </button>
        <WorkPassButton className="sponsor" title="Can you sponsor me? Singapore EP and S Pass check">
          <span>
            <IdCard size={26} />
          </span>
          Sponsor
        </WorkPassButton>
        <Link className="summary" to="/recruiter" title="One-page recruiter summary">
          <span>
            <UserRoundSearch size={26} />
          </span>
          Summary
        </Link>
      </div>
      {fit && <FitCheck onClose={() => setFit(false)} />}

      <div className="cp-chat" aria-live="polite">
        <p className="in">Hi! Hiring, or just saying hello?</p>
        {picked && (
          <p className="out" key={picked.id}>
            {picked.message}
          </p>
        )}
      </div>

      {picked ? (
        <div className="cp-send">
          <a className="whatsapp" href={whatsapp} target="_blank" rel="noreferrer">
            Send on WhatsApp
          </a>
          <a className="email" href={email}>
            Send by email
          </a>
          <button type="button" onClick={() => setPicked(null)}>
            ← Pick another message
          </button>
        </div>
      ) : (
        <div className="cp-replies">
          {topics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => {
                sfx.play('select');
                track('contact-reply', { topic: topic.id });
                setPicked(topic);
              }}
            >
              {topic.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

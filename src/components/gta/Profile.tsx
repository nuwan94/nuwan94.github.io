import { Fragment } from 'react';
import { art } from '@/data/art';
import { GitHubIcon, LinkedInIcon } from '@/components/site/icons';
import { ArtIcon } from './ui';
import { useGoTo } from './nav';
import { CvButton } from './CvButton';
import { useModeText } from '@/lib/modes';
import { useCheat } from '@/lib/cheats';

const stats = [
  // rich: the same number with three commas (the trescomas cheat).
  { value: '10+', rich: '10,000,000,000+', label: 'Years building for the web' },
  { value: '25+', rich: '25,000,000,000+', label: 'Projects shipped' },
  { value: '1st', rich: '1,000,000,000st', label: 'Class honours' },
];

export function Profile() {
  const t = useModeText();
  const comas = useCheat('rich');
  const goTo = useGoTo();
  const city = art('city-bg');

  return (
    <div className="hero-body">
      {city && <img className="city" src={city} alt="" />}

      <div className="left">
        <div className="idcard-wrap">
          <img className="player" src={art('player-full')} alt="" />
          <div className="slant idcard glow-pink">
            <div className="in">
              <div>
                <span className="kicker">{t('Full-Stack Software Engineer')}</span>
                <h1>Nuwan Alawatta</h1>
              </div>
              <div className="pills">
                <span className="pill live">{t('Open to roles')}</span>
                <span className="pill">5+ yrs · Java, Spring Boot, React</span>
              </div>
              <div className={`stats ${comas ? 'comas' : ''}`}>
                {stats.map((s) => (
                  <div key={s.label} className="stat">
                    <b key={String(comas)}>
                      {/* Narrow columns wrap the long version after a comma. */}
                      {comas
                        ? s.rich.split(',').map((part, i) => (
                            <Fragment key={i}>
                              {i > 0 && (
                                <>
                                  ,<wbr />
                                </>
                              )}
                              {part}
                            </Fragment>
                          ))
                        : s.value}
                    </b>
                    <small>{s.label}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="tiles">
          <button className="slant tile" onClick={() => goTo('projects')}>
            <div className="in">
              <div>
                <b className="cyan">Projects</b>
                <small>See what I've shipped</small>
              </div>
              <ArtIcon name="map" accent="cyan" />
            </div>
          </button>
          <button className="slant both tile" onClick={() => goTo('experience')}>
            <div className="in">
              <ArtIcon name="backend" />
              <div style={{ textAlign: 'right' }}>
                <b className="pink">Experience</b>
                <small>See where I've worked</small>
              </div>
            </div>
          </button>
        </div>

        <div className="actions">
          <CvButton />
          <button className="act contact" onClick={() => goTo('contact')}>
            CONTACT
          </button>
          <a
            className="act icon"
            href="https://linkedin.com/in/nsa94"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
          >
            <LinkedInIcon width={24} height={24} />
          </a>
          <a
            className="act icon"
            href="https://github.com/nuwan94"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <GitHubIcon width={26} height={26} />
          </a>
        </div>
      </div>

      <div className="right">
        <img className="portrait" src={art('hero-portrait')} alt="Illustrated portrait of Nuwan holding a keyboard" />
      </div>
    </div>
  );
}

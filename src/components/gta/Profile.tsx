import { art } from '@/data/art';
import { GitHubIcon, LinkedInIcon } from '@/components/site/icons';
import { ArtIcon } from './ui';
import { useGoTo } from './nav';

const stats = [
  { value: '5+', label: 'Years experience' },
  { value: '10+', label: 'Projects shipped' },
  { value: '1st', label: 'Class honours' },
];

export function Profile() {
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
                <span className="kicker">Full-Stack Software Engineer</span>
                <h1>Nuwan Alawatta</h1>
              </div>
              <div className="pills">
                <span className="pill live">Open to roles</span>
                <span className="pill">Senior · Java, Spring Boot, React</span>
              </div>
              <div className="stats">
                {stats.map((s) => (
                  <div key={s.label} className="stat">
                    <b>{s.value}</b>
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
          <a className="bigbtn" href="/Nuwan_Alawatta_CV.pdf" download>
            <b>Download CV</b>
            <small>Save a copy for later</small>
          </a>
          <button className="act contact" onClick={() => goTo('contact')}>
            CONTACT
          </button>
          <a className="act icon" href="https://linkedin.com/in/nsa94" target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedInIcon width={24} height={24} />
          </a>
          <a className="act icon" href="https://github.com/nuwan94" target="_blank" rel="noreferrer" aria-label="GitHub">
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

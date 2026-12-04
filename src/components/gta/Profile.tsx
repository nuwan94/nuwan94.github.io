import { art } from '@/data/art';
import { GitHubIcon, LinkedInIcon } from '@/components/site/icons';
import { ArtIcon } from './ui';
import { useGoTo } from './nav';

export function Profile() {
  const goTo = useGoTo();
  const city = art('city-bg');

  return (
    <div className="hero-body">
        {city && <img className="city" src={city} alt="" />}

        <div className="left">
          <img className="player" src={art('player-full')} alt="" />

          <div className="slant idcard glow-pink">
            <div className="in">
              <div className="idrow">
                <h1>Nuwan Alawatta</h1>
              </div>
              <div className="role">Full-Stack Software Engineer</div>
              <div className="money">
                <div>
                  <i className="chip" />
                  <div>
                    <small>Experience</small>
                    <strong>5+ years</strong>
                  </div>
                </div>
                <div>
                  <i className="chip b" />
                  <div>
                    <small>Shipped</small>
                    <strong>10+ projects</strong>
                  </div>
                </div>
                <div>
                  <i className="chip c" />
                  <div>
                    <small>Degree</small>
                    <strong>First Class</strong>
                  </div>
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

          <a className="bigbtn" href="/Nuwan_Alawatta_CV.pdf" download>
            <b>Download CV</b>
            <small>Save a copy for later</small>
          </a>
        </div>

        <div className="right">
          <img className="portrait" src={art('hero-portrait')} alt="Illustrated portrait of Nuwan holding a keyboard" />
          <div className="hexes">
            <div className="hex hx1">
              <div>
                <small>Status</small>
                <b className="cyan">Open to roles</b>
              </div>
            </div>
            <a className="hex hx3" href="https://github.com/nuwan94" target="_blank" rel="noreferrer" aria-label="GitHub">
              <div>
                <GitHubIcon width={34} height={34} />
              </div>
            </a>
            <a className="hex hx4" href="https://linkedin.com/in/nsa94" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <div>
                <LinkedInIcon width={28} height={28} />
              </div>
            </a>
            <div className="hex hx5">
              <div>
                <small>Level</small>
                <span>Senior</span>
                <small>Full-stack</small>
              </div>
            </div>
          </div>
          <button className="exit" onClick={() => goTo('contact')}>
            CONTACT
          </button>
        </div>
    </div>
  );
}

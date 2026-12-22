import { useEffect, useLayoutEffect, useState } from 'react';
import CommitMap from './CommitMap';
import WaveMosaic from './WaveMosaic';
import VariableProximity from './reactbits/VariableProximity';
import contributions from './contributions.json';
import { BEFORE, LINKS, PROJECTS, SECTIONS, SKILLS, type Project } from './content';

const asOf = new Intl.DateTimeFormat('en-CA', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(contributions.asOf));

function Rail({ light, onToggle }: { light: boolean; onToggle: () => void }) {
  const [active, setActive] = useState('top');

  useEffect(() => {
    // the current section is the last one to pass the top quarter, or the final one at the end of the page
    const update = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const passed = SECTIONS.filter(s => document.getElementById(s.id)!.getBoundingClientRect().top < innerHeight / 4);
      setActive((atEnd ? SECTIONS : passed).at(-1)?.id ?? 'top');
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
    };
  }, []);

  return (
    <nav className="rail" aria-label="Sections">
      {SECTIONS.map((s, i) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          style={{ background: `var(--g${i})` }}
          aria-current={active === s.id ? 'true' : undefined}
        >
          <span>{s.label}</span>
        </a>
      ))}
      <button type="button" onClick={onToggle} aria-label={`Switch to ${light ? 'dark' : 'light'} mode`}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          {light ? (
            <path fill="currentColor" d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
          ) : (
            <path
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="2"
              d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            />
          )}
        </svg>
      </button>
    </nav>
  );
}

function ProjectEntry({ project, light }: { project: Project; light: boolean }) {
  const [file, alt] = (!light && project.darkShot) || project.shot;
  return (
    <article className="project" id={project.id}>
      <a className="shot" href={project.links[0][1]} tabIndex={-1}>
        <img src={`${import.meta.env.BASE_URL}shots/${file}`} alt={alt} width={1600} height={1000} loading="lazy" />
      </a>
      <div className="label">
        <div className="title">
          <h3>{project.name}</h3>
          <p className="links">
            {project.links.map(([label, href]) => (
              <a key={href} href={href} aria-label={`${label}: ${project.name}`}>
                {label}
              </a>
            ))}
          </p>
        </div>
        <p>{project.what}</p>
        <p>{project.proof}</p>
        <p className="soft">{project.stack}</p>
      </div>
    </article>
  );
}

const Seam = () => <div className="seam" aria-hidden="true" />;

export default function App() {
  // index.html sets the first theme before anything paints: the saved choice, else the system's
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light');

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = light ? '#E2D3CE' : '#10121E';
  }, [light]);

  const toggle = () => {
    setLight(!light);
    try {
      localStorage.setItem('theme', light ? 'dark' : 'light');
    } catch {
      // storage is blocked: the choice lasts until the page closes
    }
  };

  return (
    <>
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <WaveMosaic light={light} />
      <Rail light={light} onToggle={toggle} />
      <main>
        <section id="top" className="intro">
          <div className="intro-text">
            <h1>
              <VariableProximity
                label="Anirud Iyengar"
                fromFontVariationSettings="'wght' 560, 'wdth' 100"
                toFontVariationSettings="'wght' 900, 'wdth' 125"
                radius={190}
                falloff="gaussian"
              />
            </h1>
            <p className="lede">I study computer science at the University of Waterloo.</p>
            <p className="links">
              <a href={LINKS.resume}>Resume</a>
              <a href={`mailto:${LINKS.email}`}>Email</a>
              <a href={LINKS.github}>GitHub</a>
              <a href={LINKS.linkedin}>LinkedIn</a>
            </p>
            <h2 className="small">Currently</h2>
            <ul>
              <li>
                Developing Kestrel, an autonomous drone that uses face recognition to follow a person and target them with
                a water gun
              </li>
              <li>
                Looking for a <a href="#contact">Summer 2027 co-op</a>, my first work term
              </li>
            </ul>
          </div>
        </section>
        <Seam />

        <section id="projects">
          <h2>Projects</h2>
          <div className="projects">
            {PROJECTS.map(p => (
              <ProjectEntry key={p.id} project={p} light={light} />
            ))}
          </div>
        </section>
        <Seam />

        <section id="before">
          <h2>Before Waterloo</h2>
          <div className="entries">
            {BEFORE.map(b => (
              <article key={b.place}>
                <h3>{b.place}</h3>
                <p className="soft">
                  {b.role}, {b.when}
                </p>
                <p>{b.text}</p>
              </article>
            ))}
          </div>
        </section>
        <Seam />

        <section id="code">
          <h2>{contributions.total.toLocaleString('en-CA')} GitHub contributions in a year</h2>
          <p className="soft">
            Counted on {asOf}. The first landed in July 2026. <a href={LINKS.github}>See the repos</a>
          </p>
          <div className="proof">
            <CommitMap />
            <dl className="skills">
              {SKILLS.map(([group, items]) => (
                <div key={group}>
                  <dt>{group}</dt>
                  <dd>{items}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <Seam />

        <section id="contact">
          <h2>I'm looking for a Summer 2027 co-op</h2>
          <p className="lede">If you're hiring, or want to talk through any of these projects, write to me.</p>
          <p className="address">
            <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
          </p>
          <p className="links">
            <a href={LINKS.resume}>Resume</a>
            <a href={LINKS.github}>GitHub</a>
            <a href={LINKS.linkedin}>LinkedIn</a>
          </p>
          <footer className="soft">
            <span>Anirud Iyengar, 2026</span>
            <a href="#top">Back to top</a>
          </footer>
        </section>
      </main>
    </>
  );
}

import { useEffect, useLayoutEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import CommitMap from './CommitMap';
import WaveMosaic from './WaveMosaic';
import VariableProximity from './reactbits/VariableProximity';
import contributions from './contributions.json';
import { BEFORE, LINKS, PLACES, PROJECTS, SECTIONS, SKILLS, type Project } from './content';

const asOf = new Intl.DateTimeFormat('en-CA', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(contributions.asOf));

type RailProps = { sections: typeof SECTIONS; light: boolean; onToggle: () => void };

export function Rail({ sections, light, onToggle }: RailProps) {
  const [active, setActive] = useState('top');

  // rendering replaces the section the browser was about to scroll to, so finish the trip for a link
  // straight to one; after a reload or going back, the browser puts readers where they were
  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (visit?.type === 'navigate' && scrollY === 0) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  useEffect(() => {
    // the current section is the last one to pass the top quarter, or the final one at the end of the page
    const update = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const passed = sections.filter(s => document.getElementById(s.id)!.getBoundingClientRect().top < innerHeight / 4);
      setActive((atEnd ? sections : passed).at(-1)?.id ?? 'top');
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
    };
  }, [sections]);

  return (
    <nav className="rail" aria-label="Sections" style={{ '--sections': sections.length } as CSSProperties}>
      {sections.map((s, i) => (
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
  const [playing, setPlaying] = useState(false);
  const [file, alt] = (!light && project.darkShot) || project.shot;
  const main = project.links[0][1];
  const play = (e: MouseEvent) => {
    e.preventDefault();
    setPlaying(true);
  };
  const onClick = main.endsWith('.mp4') ? play : undefined; // a clip plays where the picture was
  return (
    <article className="project" id={project.id}>
      {playing ? (
        <video className="shot" src={main} aria-label={alt} width={1600} height={1000} autoPlay muted loop playsInline controls />
      ) : (
        <a className="shot" href={main} tabIndex={-1} onClick={onClick}>
          <img src={`${import.meta.env.BASE_URL}shots/${file}`} alt={alt} width={1600} height={1000} loading="lazy" />
        </a>
      )}
      <div className="label">
        <div className="title">
          <h3>{project.name}</h3>
          <p className="links">
            {project.links.map(([label, href]) => (
              <a key={href} href={href} aria-label={`${label}: ${project.name}`} onClick={href === main ? onClick : undefined}>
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

export const Seam = () => <div className="seam" aria-hidden="true" />;

export function useTheme() {
  // index.html sets the first theme before anything paints: the saved choice, else the system's.
  // There is no document when scripts/prerender.mjs renders the page.
  const [light, setLight] = useState(() => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light');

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

  return [light, toggle] as const;
}

export default function App() {
  const [light, toggle] = useTheme();

  return (
    <>
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <WaveMosaic light={light} />
      <Rail sections={SECTIONS} light={light} onToggle={toggle} />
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
            <p className="lede">
              I'm in first-year computer science at the <a href={PLACES.waterloo}>University of Waterloo</a>, graduating&nbsp;in&nbsp;2031.
              <br />
              I'm looking for a <a href="#contact">Summer 2027 co-op</a> (May to August), my&nbsp;first&nbsp;work&nbsp;term.
            </p>
            <p className="links">
              <a href={LINKS.resume}>Resume</a>
              <a href={`mailto:${LINKS.email}`}>Email</a>
              <a href={LINKS.github}>GitHub</a>
              <a href={LINKS.linkedin}>LinkedIn</a>
              <a href={LINKS.personal}>Personal page</a>
            </p>
            <h2 className="small">What I've worked on</h2>
            <ul>
              {PROJECTS.map(p => (
                <li key={p.id}>
                  <a href={`#${p.id}`}>{p.name}</a>, {p.short}
                </li>
              ))}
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
              <article key={b.role}>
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
          <p className="lede">
            I'm free from May to August 2027. If you're hiring, or want to talk through any of these projects, write to me.
          </p>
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

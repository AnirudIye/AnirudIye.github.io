// The personal page, at /personal/.
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Rail, Seam, useTheme } from './App';
import WaveMosaic from './WaveMosaic';
import { LINKS, PLACES } from './content';
import { covers } from './covers';
import VariableProximity from './reactbits/VariableProximity';

const SECTIONS = [
  { id: 'top', label: 'Intro' },
  { id: 'years', label: 'Years' },
  { id: 'songs', label: 'Songs' },
  { id: 'hobbies', label: 'Hobbies' },
  { id: 'contact', label: 'Contact' }
];

// from my resume and experience bank, plus dates the bank lacks: Skills Ontario (it runs every May), band, math team, Chemistry Club
const YEARS: [year: number, events: [month: string, what: ReactNode][]][] = [
  [
    2022,
    [
      [
        'September',
        <>
          I started at <a href={PLACES.pickering}>Pickering High School</a> in Ajax, and spent my first year in the school band.
        </>
      ]
    ]
  ],
  [
    2023,
    [
      ['September', 'I joined the robotics team.'],
      [
        'November',
        <>
          I began volunteering at <a href={PLACES.marilake}>Marilake Academy</a>, a private tutoring school in Scarborough. My job
          was admin until they ran short of tutors. I filled in for two math classes and an English one, and ended up keeping all
          three.
        </>
      ]
    ]
  ],
  [
    2024,
    [
      [
        'May',
        <>
          The robotics team placed in the top 10 in the province at <a href={PLACES.skillsOntario}>Skills Ontario</a>.
        </>
      ],
      [
        'June',
        'I taught my last class at Marilake. My 45 students were in Grades 6 to 8, and their average unit test score rose 15% after I replaced worksheet drills with learning games. Other tutors there took up the approach.'
      ],
      [
        'September',
        'I became robotics team lead and joined the math team, and stayed with both until I graduated. I ran the build of four robots with 22 students, and wrote the Python that let a robot find, collect and shoot game pieces on its own.'
      ]
    ]
  ],
  [
    2025,
    [
      [
        'May',
        <>
          We finished in the top 10 at Skills Ontario for the second year in a row. That year I also placed in the 92nd percentile
          in the <a href={PLACES.oapt}>OAPT physics contest</a>, and earned one of five Distinctions at my school in the{' '}
          <a href={PLACES.avogadro}>Avogadro chemistry contest</a>.
        </>
      ],
      ['September', 'I joined the Chemistry Club executive for my last year of high school.']
    ]
  ],
  [
    2026,
    [
      [
        'June',
        'I graduated from high school with a 96.5% average in my top six courses, plus the top proficiency awards in Grade 12 Chemistry and Advanced Functions.'
      ],
      [
        'July',
        <>
          I built two web apps: <a href="../#footyboard">FootyBoard</a>, a tactics board that a soccer coaching staff can edit
          together, and <a href="../#betterdresser">BetterDresser</a>, which picks a daily outfit from clothes you own.
        </>
      ],
      [
        'August',
        <>
          I started <a href="../#difflens">DiffLens</a>, an AI reviewer for GitHub pull requests, and led development of{' '}
          <a href="../#clear-a-yard">Clear A Yard</a>, a Roblox game where you begin with shears and work up to a bulldozer.
        </>
      ],
      [
        'September',
        <>
          I began computer science at the <a href={PLACES.waterloo}>University of Waterloo</a>, and finished the first term with a
          GPA of 3.96 out of 4.0.
        </>
      ],
      [
        'October',
        <>
          <a href="../#strikeline">Strikeline</a> came next, a model that predicts the winner of a UFC fight after every round.
          By the end of the month, Clear A Yard had passed 16,800 visits.
        </>
      ],
      [
        'December',
        <>
          On the 5th, Strikeline followed a 14-fight card on its own and made all 26 of its paper-trading decisions within a
          minute of the bell. That same week I wrote the targeting for <a href="../#kestrel">Kestrel</a>, a drone with a water
          gun that I'm building with three others.
        </>
      ]
    ]
  ],
  [
    2027,
    [
      [
        'May',
        <>
          My first co-op term starts. It runs to August, and <a href="../#contact">I'm still looking for a job</a>.
        </>
      ]
    ]
  ],
  [2031, [['May', 'I graduate with a Bachelor of Computer Science.']]]
];

// track and cover are Spotify's ids
const SONGS: [title: string, artist: string, track: string, cover: string][] = [
  ['Borderline', 'Tame Impala', '5hM5arv9KDbCHS0k9uqwjr', '58267bd34420a00d5cf83a49'],
  ["Don't Stop 'Til You Get Enough", 'Michael Jackson', '46eu3SBuFCXWsPT39Yg3tJ', '2b74bf21c7e4f56758610949'],
  ['We Are the People', 'Empire of the Sun', '57RHMnLMQx8Qz5V6c0E8dF', 'fffbc6bb8f405c2dacf8d64b'],
  ["Heard 'Em Say", 'Kanye West and Adam Levine', '6yIjtVtnOBeC8SwdVHzAuF', '428d2255141c2119409a31b2'],
  ["Hold On, We're Going Home", 'Drake and Majid Jordan', '6jdOi5U5LBzQrc4c1VT983', 'adfb5909ec66db5fbb4d06c8'],
  ['Sunflower', 'Post Malone and Swae Lee', '3KkXRkHbMCARz0aVfEt68P', 'e2e352d89826aef6dbd5ff8f']
];

function Songs() {
  const list = useRef<HTMLUListElement>(null);

  // every title fills the column, like the names on a gig poster
  useLayoutEffect(() => {
    const pen = document.createElement('canvas').getContext('2d')!;
    const fit = () =>
      list.current?.querySelectorAll('a').forEach(title => {
        pen.font = `640 ${title.className ? 'condensed' : 'expanded'} 100px "Mona Sans Variable"`;
        // a letter starts a little inside its own box, B more than W: line up the ink, not the boxes
        const inset = pen.measureText(title.text[0]).actualBoundingBoxLeft / 100;
        const em = parseFloat(getComputedStyle(title).fontSize);
        title.style.marginLeft = `${inset}em`;
        title.style.fontSize = `calc(var(--column) * ${em / (title.getBoundingClientRect().width + inset * em)})`;
      });
    fit();
    document.fonts.load('1em "Mona Sans Variable"').then(fit);
  }, []);
  useEffect(() => covers(list.current!), []);

  return (
    <ul className="songs" ref={list}>
      {SONGS.map(([title, artist, track, cover], i) => (
        <li key={track} style={{ '--i': i, '--letters': title.length } as CSSProperties}>
          <a className={title.length > 14 ? 'long' : undefined} href={`https://open.spotify.com/track/${track}`}>
            {title}
          </a>
          <p className="by">
            <img src={`https://i.scdn.co/image/ab67616d00001e02${cover}`} alt="" width={300} height={300} loading="lazy" crossOrigin="anonymous" />
            {artist}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function Personal() {
  const [light, toggle] = useTheme();

  return (
    <>
      <a className="skip" href="#years">
        Skip to the years
      </a>
      <WaveMosaic light={light} />
      <Rail sections={SECTIONS} light={light} onToggle={toggle} />
      <main>
        <section id="top" className="intro">
          <div className="intro-text">
            <h1>
              <VariableProximity
                label="Everything else"
                fromFontVariationSettings="'wght' 560, 'wdth' 100"
                toFontVariationSettings="'wght' 900, 'wdth' 125"
                radius={190}
                falloff="gaussian"
              />
            </h1>
            <p className="lede">
              My projects are on the <a href="../">main page</a>. This one has my years so far, six favourite songs and what I
              do away from a screen.
            </p>
          </div>
        </section>
        <Seam />

        <section id="years">
          <h2>2022 to 2031</h2>
          <dl className="years">
            {YEARS.map(([year, events]) => (
              <div key={year}>
                <dt>
                  <span>{year}</span>
                </dt>
                <dd>
                  <ol>
                    {events.map(([month, what]) => (
                      <li key={month}>
                        <b>{month}</b>
                        <p>{what}</p>
                      </li>
                    ))}
                  </ol>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <Seam />

        <section id="songs">
          <h2>Favourite songs</h2>
          <Songs />
        </section>
        <Seam />

        <section id="hobbies">
          <h2>Hobbies and languages</h2>
          <div className="entries">
            <article>
              <h3>Soccer</h3>
              <p>
                I've played it competitively and for fun, and it's the reason <a href="../#footyboard">FootyBoard</a> exists.
              </p>
            </article>
            <article>
              <h3>Piano</h3>
              <p>
                I'm at Level 5 with the <a href={PLACES.conservatory}>Royal Conservatory of Music</a>.
              </p>
            </article>
            <article>
              <h3>Lifeguarding</h3>
              <p>
                I took the <a href={PLACES.lifeguard}>National Lifeguard</a> and Swim Instructor courses, 120 hours between them.
              </p>
            </article>
            <article>
              <h3>Languages</h3>
              <p>
                I'm fluent in English, I speak Tamil (<span lang="ta">தமிழ்</span>), and I read and write French.
              </p>
            </article>
          </div>
        </section>
        <Seam />

        <section id="contact">
          <h2>Write to me</h2>
          <p className="lede">About a project, a co-op, or the song this list is missing.</p>
          <p className="address">
            <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
          </p>
          <p className="links">
            <a href="../#projects">My projects</a>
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

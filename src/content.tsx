// Every fact here comes from my resume and experience bank; keep the two in step.

export const STOPS = ['#10121E', '#2D1827', '#7C2D32', '#C57B71', '#E2D3CE'];

export const SECTIONS = [
  { id: 'top', label: 'Intro' },
  { id: 'projects', label: 'Projects' },
  { id: 'before', label: 'Before' },
  { id: 'code', label: 'Code' },
  { id: 'contact', label: 'Contact' }
];

export const LINKS = {
  email: 'apiyenga@uwaterloo.ca',
  github: 'https://github.com/AnirudIye',
  linkedin: 'https://www.linkedin.com/in/anirud-iyengar-93b0ba3b5/',
  personal: `${import.meta.env.BASE_URL}personal/`,
  resume: `${import.meta.env.BASE_URL}resume.pdf` // the current resume with the phone number left off
};

// linked at the first mention on each page
export const PLACES = {
  waterloo: 'https://uwaterloo.ca/',
  pickering: 'https://www.ddsb.ca/pickeringhs/',
  marilake: 'https://www.marilakeschool.ca/',
  skillsOntario: 'https://skillsontario.com/',
  oapt: 'https://oaopt.wildapricot.org/contest', // spelled that way: oapt.ca itself links to it
  avogadro: 'https://uwaterloo.ca/centre-advanced-science-education/science-contests/chemistry-high-school-exams',
  conservatory: 'https://www.rcmusic.com/',
  lifeguard: 'https://www.lifesavingsociety.com/lifeguarding/national-lifeguard.aspx'
};

type Shot = [file: string, alt: string];

export type Project = {
  id: string;
  name: string;
  short: string; // finishes the line "<name>, ..." in the intro
  what: string;
  proof: string;
  stack: string;
  shot: Shot;
  darkShot?: Shot; // only where the project itself has a dark side
  links: [label: string, href: string][];
};

export const PROJECTS: Project[] = [
  {
    id: 'kestrel',
    name: 'Kestrel',
    short: 'an autonomous drone that follows people and sprays them with water',
    what: 'An F450 quadcopter that finds a person and sprays them with water, either following them or hovering and turning to face them. A Raspberry Pi 4 detects faces with OpenCV and steers over MAVLink, while PX4 handles flight and holds position by GPS.',
    proof: "In one flight it followed a walking person for 91 seconds and sprayed them 9 times. I built it with three others, and wrote the hover mode's targeting, which locks onto one person instead of jumping between people.",
    stack: 'Python, OpenCV, Raspberry Pi 4, PX4, MAVLink',
    shot: ['kestrel.webp', 'Kestrel in flight: a red and white quadcopter against a cloudy sky, with a water tank slung under it'],
    links: [
      ['Watch a test flight', `${import.meta.env.BASE_URL}kestrel.mp4`],
      ['Source', 'https://github.com/aaronkoolkoder/kestrel']
    ]
  },
  {
    id: 'railguard',
    name: 'Railguard',
    short: "a simulated bank's fraud detector",
    what: 'A fraud detector that allows, holds or blocks simulated instant payments as they arrive. When its model starts missing fraud, it trains a new one, which has to pass validation before it goes live.',
    proof: 'At 1,000 payments a second on one laptop, 99% were decided within 75\u00a0ms. Every push runs 950 tests in Python and 295 in Java.',
    stack: 'Java, Spring Boot, Kafka Streams, Python, scikit-learn, PostgreSQL',
    shot: ['railguard.webp', 'Railguard home page: a fraud model for instant payments that retrains when the fraud changes, beside a round trading desk in a crowd'],
    links: [
      ['Visit the site', 'https://anirud.ca/railguard/'],
      ['Source', 'https://github.com/AnirudIye/railguard']
    ]
  },
  {
    id: 'difflens',
    name: 'DiffLens',
    short: 'an AI code reviewer for GitHub',
    what: 'An AI reviewer for GitHub pull requests that checks every file and line the model cites against the commit.',
    proof: 'Credential-scanner alerts fell from 216 to 32 across 7 public repos, including Flask and Zod. 564 tests cover the API.',
    stack: 'Python, FastAPI, Next.js, PostgreSQL, Redis, Docker',
    shot: ['difflens-light.webp', 'DiffLens findings on checkout/payments.py, with a committed AWS key marked critical'],
    darkShot: ['difflens-dark.webp', 'DiffLens findings on checkout/payments.py, with a committed AWS key marked critical'],
    links: [
      ['Try the demo', 'https://difflens-zeta.vercel.app/demo'],
      ['Source', 'https://github.com/AnirudIye/difflens']
    ]
  },
  {
    id: 'strikeline',
    name: 'Strikeline',
    short: 'a live UFC fight predictor',
    what: 'A model that predicts the winner of a UFC fight after every round, then paper-trades Kalshi and Polymarket while the fight is still going.',
    proof: 'On the 58 newest fights, all held out of training, it picked the winner at 76.4% of round breaks. Each market picked 68.2%.',
    stack: 'Python, polars, scikit-learn, ONNX Runtime',
    shot: ['strikeline-light.webp', 'Strikeline scorecard: the model picked the winner 76.4% of the time, Kalshi and Polymarket 68.2%'],
    darkShot: ['strikeline-dark.webp', 'Strikeline home page: a live UFC model that predicts who wins after every round'],
    links: [
      ['Visit the site', 'https://anirud.ca/strikeline/'],
      ['Source', 'https://github.com/AnirudIye/strikeline']
    ]
  },
  {
    id: 'footyboard',
    name: 'FootyBoard',
    short: 'a shared soccer tactics board',
    what: 'A soccer tactics board that a whole coaching staff edits together in the browser, with no account.',
    proof: 'It has peaked at 50+ people editing at once across the site, over 23 live sessions. In load tests, moves reached other screens in under 50 ms.',
    stack: 'React 19, TypeScript, Konva, Node.js, PostgreSQL',
    shot: ['footyboard-light.webp', 'The FootyBoard editor: red and blue teams on a pitch, with drawing tools below'],
    darkShot: ['footyboard-dark.webp', 'The FootyBoard editor: red and blue teams on a pitch, with drawing tools below'],
    links: [
      ['Open the board', 'https://www.footyboard.me/'],
      ['Source', 'https://github.com/AnirudIye/FootyBoard']
    ]
  },
  {
    id: 'poltar',
    name: 'Poltar',
    short: 'an iPhone app that furnishes a scanned room',
    what: 'An iOS app that scans a room with LiDAR, then furnishes it from a description like "calm japandi bedroom" with pieces that fit. You can walk through the result in 3D or AR, and change it by typing "make it cheaper".',
    proof: 'Built in a day at UofTHacks Hack-or-Treat, on a team of four. It fits the furniture to your budget, gives you up to three layouts to choose from, and runs entirely on the phone.',
    stack: 'Swift, SwiftUI, RoomPlan, ARKit, SceneKit',
    shot: ['poltar.webp', 'Three Poltar screens: a board of furnished rooms under a pumpkin banner, a bedroom layout in 3D, and a floor plan with typed changes'],
    links: [['Source', 'https://github.com/anujmish1229/poltar']]
  },
  {
    id: 'clear-a-yard',
    name: 'Clear A Yard',
    short: 'a Roblox game with 16,800+ visits',
    what: 'A Roblox game about clearing overgrown yards. I led development.',
    proof: '16,800+ visits and 218 favorites within 10 weeks of launch.',
    stack: 'Luau, Roblox Studio',
    shot: ['clearayard.webp', 'Clear A Yard key art: a Roblox character between a burnt-out house and a tidy one with a blue roof'],
    links: [['Play on Roblox', 'https://www.roblox.com/games/126994628128588/Clear-A-Yard']]
  },
  {
    id: 'betterdresser',
    name: 'BetterDresser',
    short: 'a daily outfit picker',
    what: 'Picks a daily outfit from the clothes you own, using live weather and your calendar.',
    proof: '10 deploys with no rollbacks, each gated on 240+ tests.',
    stack: 'FastAPI, React, TypeScript, PostgreSQL',
    shot: ['betterdresser.webp', 'BetterDresser home page: today\'s outfit picked for a breezy 14 degrees, beside the line Your wardrobe, styled by AI'],
    links: [
      ['Open the app', 'https://betterdresser.vercel.app/'],
      ['Source', 'https://github.com/AnirudIye/Wardrobe-builder-app']
    ]
  }
];

export const BEFORE = [
  {
    place: (
      <>
        <a href={PLACES.pickering}>Pickering High School</a> Robotics
      </>
    ),
    role: 'Team lead',
    when: 'Sep 2024 to Jun 2026',
    text: (
      <>
        I led 22 students to a second straight top-10 finish at <a href={PLACES.skillsOntario}>Skills Ontario</a>, and ran the
        build of 4 robots from first pitch to final testing. I also wrote the autonomous routines in Python: the robot found,
        collected and shot game pieces using a VEX vision sensor.
      </>
    )
  },
  {
    place: <a href={PLACES.marilake}>Marilake Academy</a>,
    role: 'Volunteer class tutor',
    when: 'Nov 2023 to Jun 2024',
    text: 'I taught math and English to 45 students in Grades 6 to 8. Their average unit test score rose 15% after I replaced worksheet drills with learning games. I also built them a web app for learning during and after class.'
  }
];

export const SKILLS = [
  ['Languages', 'Python, TypeScript, Java, C++, C, SQL, HTML/CSS, C#, Luau'],
  ['Frameworks', 'FastAPI, Spring Boot, React 19, Next.js, Tailwind CSS, scikit-learn, polars, Konva, Pytest, Unity'],
  ['Tools', 'PostgreSQL, Supabase, Redis, Kafka, Docker, Git, GitHub Actions, Vercel, WebSockets, ONNX Runtime, Cloudflare Tunnel']
];

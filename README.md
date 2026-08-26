# anirud.dev

Personal site. Four hand-written pages, no build step, no package manager.
Open `index.html` or serve the folder.

```bash
python -m http.server 8123
```

Live at [anirudiye.github.io](https://anirudiye.github.io), served from `main`.

## Pages

One page per section, one shared header between them. The nav marks the
current page with `aria-current="page"`, which is also the styling hook.

- `index.html` about: the terminal intro, the About column, and the Before
  Waterloo achievement rows
- `experience.html` the two shipped projects with the plot-pass entrance,
  and the certifications beneath them
- `future.html` now and next, interests, and the contact section with the
  form and the drawn rule
- `resume.html` the page form of the PDF: education, projects, experience,
  awards, certifications

Shared assets:

- `styles.css` one stylesheet, desktop layout collapsing to mobile at 860px
- `script.js` terminal intro, Waterloo clock, marquee measurement, mailto form
- `motion.js` scroll-linked animation and the work section entrance, on anime.js
- `text.js` the drawn name, the rotating phrase, the particle heading
- `interactions.js` caret sweep, border trace, glyph burst
- `backgrounds.js` the ambient field
- `vendor/anime.umd.min.js` anime.js 4.5.0, pinned and vendored
- `docs/ai-writing-tells.md` the research the copy was written against
- `Personal Site.dc.html` the original Claude Design export this was built from

Every JS module guards its own elements, so one set of scripts serves all
four pages and a page simply skips what it does not carry. `text.js` loads
only on the about page and `backgrounds.js` only on the pages with a field
mount.

Asset URLs carry a `?v=` query. Bump it in **every HTML page that
references the file** whenever a CSS or JS file changes, or returning
visitors sit on a stale copy for ten minutes.

## Palette and type

Pastel with purple as the base, by request: lavender paper grounds,
near-white panels, deep plum ink for the line work, a violet for emphasis
and an orchid for links. Around that purple anchor sit three more measured
accents, a sea teal, a deep rose and an indigo, plus decorative pastels:
the terminal's three window dots in rose, gold and mint, and a mint
channel in the ambient field. The supporting colours go where variety
reads as intent: one achievement row each, one resume panel each, the
timeline's date labels, the quicklink arrows, and the hover rotations on
the nav, the interests, the footer links and the contact icons. The
persistent wayfinding marks (numbered kickers, the nav underline, focus,
selection) stay violet everywhere; hover may play with colour because
feedback is not a landmark. The pastel lives in the surfaces; anything
that spells a word keeps enough depth to clear contrast.

| Token | Value | Role |
|---|---|---|
| `--bg` | `#f6f2fb` | lavender paper ground |
| `--bg-deep` | `#ede6f7` | the deeper band behind achievements and contact |
| `--ink-rgb` | `61 47 87` | plum ink, all body text |
| `--violet-rgb` | `91 65 147` | emphasis, kickers, the drawn outline |
| `--orchid-rgb` | `122 60 104` | links, the resume's certifications panel |
| `--teal-rgb` | `17 90 80` | the school and certifications kickers, marquee row c, the Waterloo tag, the terminal tilde, the skills panel |
| `--rose-rgb` | `138 47 82` | the awards and interests kickers, hover rotations |
| `--indigo-rgb` | `53 69 154` | the timeline's date labels and the resume's ALSO panel |

The gold exists only in the middle terminal dot (`#e8c47e`), because no
gold deep enough to letter with still reads as gold; the dots and the
field are the one place the palette runs lighter than text ever may.

The three text colours are declared as raw channels, so every translucent
use is `rgb(var(--ink-rgb) / .42)` rather than a repeated triplet. Retuning
the palette is three edits, not fifty.

Places that hold colours a token change will not reach, all needing a hand
edit alongside it: `SCANNER.channels` in `backgrounds.js`, the deposit
colours in `motion.js`, the particle fill in `text.js`, and the favicon
data URI plus the `theme-color` meta in each of the four HTML pages.

Type is **Archivo** over **IBM Plex Mono**, unchanged from the previous
palette; the faces were chosen against documented AI-design defaults and a
colour change does not touch that reasoning.

Contrast on the lavender ground, measured: ink 10.91:1, violet 7.25:1,
orchid 7.11:1, teal 7.31:1, rose 7.29:1, indigo 7.70:1, all AAA for body
text. On `--bg-deep` the accents measure 6.58:1, 6.46:1, 6.63:1, 6.62:1
and 6.99:1, AA for body text and AAA for large; ink holds 9.91:1.
No word-bearing text sits below ink at alpha .72, which composites to
4.85:1 on the page ground and 4.60:1 on the band, clearing AA at any
size; only the dashed placeholder boxes and the form's placeholder
examples run lighter. Re-measure if any colour changes.

## Motion

Two rules, both deliberate.

**Scroll animation is scrubbed, never triggered.** A triggered reveal owns a
duration, so it makes you wait for content already on screen. Nielsen Norman
found readers describe that as a loading delay and put the usable range at
100 to 400ms, against the 600 to 800ms most sites ship. A scrubbed animation
is a function of scroll position, so it has no duration to wait through and
it runs backwards when you scroll back.

The closing paragraph's word scrub follows the same reasoning further: it
only arms when the paragraph starts below the fold at load. On the future
page that paragraph sits near the top on desktop, and a scrub there would
hold a third of the words hidden for a reader who has not scrolled.

**Nothing here is the generated default.** For scroll that default is
opacity 0 to 1 plus `translateY(20px)`, from an IntersectionObserver at
`threshold: 0.1`, staggered `index * 100`ms, over 600ms, on
`cubic-bezier(0.4, 0, 0.2, 1)`. For buttons it is `hover:scale-105`, a
`shadow-lg` lift, and a gradient shine. None of those values appear in this
repo. Reveals are mask wipes with no opacity on text; hover is a caret sweep
and a drawn border.

The border trace is built per element in `interactions.js` from the
measured box and the computed border-radius: the viewBox matches the
element's own pixels and each corner is a quarter arc at the element's real
radius. It used to stretch one sharp 100x40 rectangle over everything,
which drew square corners across the 6px-radius buttons and the
20px-radius pill.

Everything respects `prefers-reduced-motion`. anime.js has no handling of its
own, so each module checks and returns early.

### The work section is the one exception, on purpose

`plot()` in `motion.js` is triggered rather than scrubbed. Do not "fix" it to
match the first rule, because it already follows the reasoning behind that
rule rather than breaking it: the cards are fully drawn at first paint, at
every scroll position, and the entrance plays over the top of them. Corner
brackets, a plotter head running down each card, and deposits firing under
it as it crosses the screenshot, the live link and the stack chips. Nothing
it touches gates legibility, and every frozen frame of it is readable.

Its deposit timings are computed from measured geometry rather than picked by
hand, so they follow the elements if the card changes height or the copy
grows.

### Known library bugs

Three, all in anime.js 4.5.0, all found the hard way.

**An explicit `target` breaks `refresh()`.** Any `onScroll` observer given one
throws on a null internal reference, whether the target is a selector string
or a resolved element. Every observer in `motion.js` omits `target` and
defaults to the elements it animates.

**Colours must use the comma syntax.** `rgb(r g b / a)` passes anime's
`indexOf('rgb') === 0` check, enters the colour branch, then throws on a null
regex match, because the regexes behind it are comma-only. The stylesheet uses
the space-separated form throughout, so anything handed to `animate()` needs
converting: `rgba(91, 65, 147, 0.5)`, not `rgb(91 65 147 / .5)`.

**It leaves what it animates as an inline style.** Settling on the right value
is not the same as handing the property back. An inline colour outranks every
selector without `!important`, which silently killed `.live:hover` on the two
links to the shipped work, and it pins the element to whatever the token held
at the time so a palette retune no longer reaches it. Every deposit in
`plot()` removes its property in `onComplete`.

All three are worth rechecking on the next upgrade.

## The ambient field

One effect in `backgrounds.js`, mounted where a page has a hero to carry it.
It is a canvas 2D rebuild of a WebGL contour scanner: about fifteen wavy
polylines stroked three times each in violet, orchid and periwinkle, under a
sweep envelope that crosses roughly every eight seconds. On the dark ground
it composited additively, which on lavender paper only pushes pixels toward
white, so it now strokes plain alpha lines that read as drawn contours.

- The **about page** runs it from the top of the document to the bottom of
  the intro, stopping on the achievement band's seam. The intro section
  carries `data-field-until`, which is how a page pins the layer's end.
- The **experience page** runs it to the bottom of the work section, easing
  off below the header so the cards sit on the quiet end of it and the
  certifications below stay on clean ground.
- The **future page** keeps its reading ground clean and closes on the
  faint contact mount at `--field-strength: .18`.
- The **resume page** carries none at all. A resume is the densest reading
  on the site.

**Every field is edge to edge, and that is why the top one is a
document-level layer** rather than a canvas inside a capped section: `.work`
is capped at `--maxw` and centred, so a canvas hosted there measured 1280
wide against a 1425 page and stopped 80px short of both edges while the
header above it ran full bleed.

Strength falls below `--field-hold` as a mask rather than a second canvas.
The hold is the intro's bottom edge where an intro exists and the header's
where one does not, measured in `backgrounds.js`.

All mounts on a page share one `requestAnimationFrame` loop and skip any
host that is off screen or backgrounded.

There is deliberately **no vignette**. One was declared on `::before` for a
long time and never painted: `::before`, the canvas and `::after` all sit at
`z-index: 0`, so they paint in tree order and `::before` comes before the
canvas. Raising it above the canvas was tried and rejected, because at its
stops it erased most of the hero field. `::after` is above the canvas for the
same tree-order reason, which is why the scanline does work.

## The particle heading is not selectable

The Before Waterloo heading keeps its real text in the DOM, transparent,
under a canvas that renders it as particles. Selection used to paint the
hidden Archivo glyphs back over the particles through the global
`::selection` colour, which read as a second copy of the words in another
face appearing only while highlighted. `.is-particled` now carries
`user-select: none` plus a transparent `::selection` backstop; screen
readers and crawlers still get the string.

## Still needs filling in

Everything below is marked in the HTML with `data-needs-url`, so
`grep -n 'data-needs-url' *.html` finds all of them, across all four pages.

| Marker | What it needs |
|---|---|
| `resume` | A `resume.pdf` in this folder. Linked from every page's header, the about page's quick links, the future page's pill, and the resume page's download button. |
| `portrait` | A photo for the About panel on the about page, square crop. Replace the dashed box with an `<img>`. |
| `shot-footyboard` | Screenshot of FootyBoard, roughly 16:9, on the experience page. |
| `shot-betterdresser` | Screenshot of BetterDresser, roughly 16:9, on the experience page. |

The two screenshots are the highest-value thing left. The work section
animates as though a picture is there, and until one is, the plotter head
crosses an empty dashed box.

The contact email is set to `iyengar.anirud@gmail.com` in the page markup and
`script.js`. Change it everywhere it appears if you would rather use another
address.

The copy follows `docs/ai-writing-tells.md`. Two editorial rules from the
owner, 2026-08-26: no hour counts, with one exception the owner restored
(the 10+ hours of YouTube content), and no contest scores, results read
as "distinction". Contest names were verified against the organisers
(CEMC, OAPT, University of Waterloo).

Before committing new copy:

```bash
grep -rniE 'delve|showcas|boast|underscor|pivotal|vibrant|testament|intricat|seamless|robust|leverage|foster' *.html
```

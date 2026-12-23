// Pointing at a song brings its album cover up in the wall's tiles. The picture is read from the
// small <img> already in that row.
const TILE = 6; // CSS pixels
const BLOCK = 3; // tiles along each side of a wall tile
const BLOCKS = 16; // wall tiles along each side of a cover
const WALL = BLOCK * TILE; // the wall's own tile, as in WaveMosaic
const SIDE = BLOCKS * BLOCK;
const GAP = 24;

type Picture = { fine: Uint8ClampedArray; coarse: Uint8ClampedArray };

const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));

const board = (px: number) => {
  const canvas = Object.assign(document.createElement('canvas'), { width: px, height: px });
  return { canvas, pen: canvas.getContext('2d', { willReadFrequently: px <= SIDE })! };
};

const read = (img: HTMLImageElement, across: number) => {
  const { pen } = board(across);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(img, 0, 0, across, across);
  return pen.getImageData(0, 0, across, across).data;
};

// one tile of the wall's screen: red, green and blue stripes, a darker lower half and a seam
const screen = (px: number, dpr: number) => {
  const { canvas, pen } = board(px);
  ['#ffb4b4', '#b4ffb4', '#b4b4ff'].forEach((colour, i) => {
    pen.fillStyle = colour;
    pen.fillRect((i * px) / 3, 0, px / 3, px);
  });
  pen.fillStyle = '#0000001f';
  pen.fillRect(0, px / 2, px, px / 2);
  pen.fillStyle = `rgb(0 0 0 / ${dpr / 4})`; // one device pixel, so it weighs the same on any screen
  pen.fillRect(0, 0, px, 1);
  pen.fillRect(0, 0, 1, px);
  return pen.createPattern(canvas, 'repeat')!;
};

export function covers(list: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const px = Math.floor(TILE * dpr);
  const size = (px * SIDE) / dpr;
  const { canvas, pen } = board(px * SIDE);
  const mask = screen(px, dpr);
  const dots = board(SIDE);
  const now = new ImageData(SIDE, SIDE); // the colour of every tile
  const before = new Uint8ClampedArray(now.data.length); // the same, when the song last changed
  const late = Array.from({ length: BLOCKS * BLOCKS }, Math.random); // so neighbours don't turn together
  const wait = new Float32Array(late.length); // ms until the change reaches each wall tile
  const pictures = new Map<Element, Picture>();

  canvas.className = 'cover';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.width = canvas.style.height = `${size}px`;
  canvas.hidden = true;
  document.body.append(canvas);

  let song: Element | null = null; // the one pointed at
  let shown: Element | null = null; // the one on the tiles
  let pointer = [0, 0];
  let at = [0, 0];
  let began = 0;
  let last = 0;
  let frame = 0;

  // beside the list, on the wall's grid and level with the pointer; with no room there, against the
  // page's right margin and under the title, or under the artist too if it would cover the name
  const goal = () => {
    const x = list.getBoundingClientRect().right + GAP;
    const title = song!.querySelector('a')!.getBoundingClientRect();
    const artist = song!.querySelector('.by')!.getBoundingClientRect();
    if (x + size + GAP <= innerWidth) {
      const y = calm.matches ? (title.top + title.bottom) / 2 : pointer[1];
      return [x, clamp(y - size / 2, GAP, innerHeight - size - GAP)].map(v => Math.round(v / WALL) * WALL);
    }
    const left = list.previousElementSibling!.getBoundingClientRect().right - size; // the heading spans the page
    const under = (left > artist.right ? title : artist).bottom + GAP / 2;
    const over = title.top - size - GAP / 2;
    return [left, under + size + 64 > innerHeight && over > 0 ? over : under]; // 64 clears the bottom menu
  };

  // carry on from whatever is on the tiles, and spread from the side the pointer is on
  const change = (to: Element | null, time: number) => {
    before.set(now.data);
    shown = to;
    began = time;
    const [x, y] = pointer.map((v, i) => (v - at[i]) / WALL);
    const far = late.map((_, i) => Math.hypot((i % BLOCKS) + 0.5 - x, Math.floor(i / BLOCKS) + 0.5 - y));
    const near = Math.min(...far);
    const span = Math.max(...far) - near;
    const pace = calm.matches ? 0 : to ? 1 : 0.4;
    far.forEach((d, i) => (wait[i] = (((d - near) / span) * 340 + late[i] * 120) * pace));
  };

  const paint = (time: number) => {
    const picture = shown && pictures.get(shown);
    const t = time / 1000;
    for (let y = 0, i = 0; y < SIDE; y++) {
      for (let x = 0; x < SIDE; x++, i += 4) {
        const block = Math.floor(y / BLOCK) * BLOCKS + Math.floor(x / BLOCK);
        const since = time - began - wait[block];
        if (since < 0) {
          for (let c = 0; c < 4; c++) now.data[i + c] = before[i + c];
          continue;
        }
        now.data[i + 3] = picture ? 255 : 0;
        if (!picture) continue;
        const sharp = clamp((since - 60) / 180, 0, 1); // a wall tile turns one colour, then splits into nine
        const wave = calm.matches ? 0 : Math.sin(x * 0.12 + y * 0.07 + 1.6 * Math.sin(y * 0.09 + t * 0.5) - t * 1.1);
        for (let c = 0; c < 3; c++) {
          const rough = picture.coarse[block * 4 + c];
          now.data[i + c] = (rough + (picture.fine[i + c] - rough) * sharp) * (1.3 + 0.2 * wave);
        }
      }
    }
    dots.pen.putImageData(now, 0, 0);
    pen.imageSmoothingEnabled = false;
    pen.globalCompositeOperation = 'copy';
    pen.drawImage(dots.canvas, 0, 0, canvas.width, canvas.height);
    pen.globalCompositeOperation = 'multiply';
    pen.fillStyle = mask;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.globalCompositeOperation = 'destination-in'; // tiles that are off stay clear
    pen.drawImage(dots.canvas, 0, 0, canvas.width, canvas.height);
  };

  const tick = (time: number) => {
    if (!song && !shown && time - began > 300) {
      canvas.hidden = true;
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
    if (song) {
      const to = goal();
      const step = canvas.hidden || calm.matches ? 1 : 1 - Math.exp(-(time - last) / 90);
      at = at.map((v, i) => v + (to[i] - v) * step);
      canvas.hidden = false;
      canvas.style.transform = `translate(${at.map(v => `${Math.round(v * dpr) / dpr}px`).join()})`;
      const img = song.querySelector('img')!;
      if (!pictures.has(song) && img.complete && img.naturalWidth) {
        pictures.set(song, { fine: read(img, SIDE), coarse: read(img, BLOCKS) });
      }
    }
    last = time;
    const ready = song && pictures.has(song) ? song : null; // no cover beats the wrong one
    if (ready !== shown) change(ready, time);
    paint(time);
  };

  const point = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    song = (e.target as Element).closest('li') ?? song; // between two songs, stay with the last
    pointer = [e.clientX, e.clientY];
    if (song && !frame) frame = requestAnimationFrame(tick);
  };
  const leave = () => {
    song = null;
  };

  list.addEventListener('pointerover', point); // scrolling can put another song under a still pointer
  list.addEventListener('pointermove', point);
  list.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    list.removeEventListener('pointerover', point);
    list.removeEventListener('pointermove', point);
    list.removeEventListener('pointerleave', leave);
  };
}

import { useEffect, useRef } from 'react';
import { STOPS } from './content';

// Flowing waves drawn as mosaic tiles, with the CRT phosphor triads of the reference image.
// Two passes: the waves are computed once per 18px tile into a tiny texture, then the
// screen pass draws each tile.
const TILE = 18;

const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`;

const waveShader = (texts: number) => `#version 300 es
precision highp float;
uniform vec2 uGrid;
uniform float uTime, uScroll, uIntro, uLight, uHalf;
uniform vec4 uSeams;
uniform vec4 uText[${texts}];
uniform vec3 uLab[5];
out vec4 o;

float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }

float ribbon(vec2 p) {
  vec2 q = p / 400.;
  for (float i = 1.; i < 5.; i++) {
    q.x += .7 / i * sin(i * 1.45 * q.y + uTime * .5 + i * 1.7);
    q.y += .58 / i * cos(i * 1.3 * q.x - uTime * .37 + i * 2.3);
  }
  float w = .5 + .5 * sin(3.1 * q.x + 2.3 * q.y);
  return mix(w, smoothstep(.12, .88, w), .6);
}

// Where a tile sits on the five colour stops. Dark mode lives on stops 0 to 3, light mode on 2.5 to 4.
// s: section, 0 to 4. r: wave height. below: past the intro. open: 0 under text, 1 far from it.
float tone(bool light, float s, float r, float below, float open, float grain) {
  float base = light ? 4. - s * .175 : s * .5;
  float loud = light ? mix(4. - 1.7 * pow(r, 1.7), base - (r - .5) * 2.2, below)
                     : mix(3.4 * pow(r, 1.9), base + (r - .5) * 2.8, below);
  // text reads on stops 0 to 2 in dark mode and from 3.3 up in light mode, so waves under it stay there
  float quiet = light ? clamp(base - (r - .5) * .9, 3.3, 4.) : clamp(base + (r - .5) * 1.2, 0., 2.);
  return clamp(mix(quiet, loud, open) + grain * open, light ? 2.5 : 0., light ? 4. : 3.);
}

vec3 toRgb(vec3 c) {
  vec3 l = vec3(c.x + .3963377774 * c.y + .2158037573 * c.z, c.x - .1055613458 * c.y - .0638541728 * c.z, c.x - .0894841775 * c.y - 1.2914855480 * c.z);
  l = l * l * l;
  vec3 r = mat3(4.0767416621, -1.2684380046, -.0041960863, -3.3077115913, 2.6097574011, -.7034186147, .2309699292, -.3413193965, 1.7076147010) * l;
  return mix(12.92 * r, 1.055 * pow(max(r, 0.), vec3(1. / 2.4)) - .055, step(.0031308, r));
}

void main() {
  vec2 cell = vec2(gl_FragCoord.x, uGrid.y - gl_FragCoord.y);
  vec2 p = cell * ${TILE}. + vec2(0., uScroll);

  // the section this row belongs to
  float s = 0.;
  for (int i = 0; i < 4; i++) s += smoothstep(-.8, .8, (p.y - uSeams[i]) / uHalf);

  // one wave field runs behind the whole page and quietens as it nears text
  float clear = 1e5;
  for (int i = 0; i < ${texts}; i++) clear = min(clear, length(max(max(uText[i].xy - p, p - uText[i].zw), 0.)));
  float open = smoothstep(12., 12. + clamp(uGrid.x * ${TILE}. * .22, 90., 280.), clear);
  float n = hash(floor(cell));
  float r = ribbon(p);
  float below = smoothstep(-2., .3, (p.y - uSeams.x) / uHalf);
  float grain = (n - .5) * .3;

  // the page switches on, and changes mode, tile by tile
  float lit = smoothstep(n * .7, n * .7 + .3, uIntro);
  float flip = smoothstep(n * .7, n * .7 + .3, uLight);
  float level = mix(tone(false, s, r, below, open, grain), tone(true, s, r, below, open, grain), flip);
  level = mix(mix(s * .5, 4. - s * .175, flip), level, lit);
  int i = int(min(level, 3.));
  o = vec4(clamp(toRgb(mix(uLab[i], uLab[i + 1], level - float(i))), 0., 1.), lit * mix(.35, 1., open));
}`;

const SCREEN = `#version 300 es
precision highp float;
uniform sampler2D uTiles;
uniform vec2 uRes, uGrid;
uniform float uSize;
out vec4 o;

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 at = min(floor(px / uSize), uGrid - 1.);
  vec4 c = texelFetch(uTiles, ivec2(at.x, uGrid.y - 1. - at.y), 0);

  vec2 q = fract(px / uSize);
  float stripe = floor(q.x * 3.);
  // full stripes turn pale tiles mint and lilac, so they fade as the tile gets paler
  float tint = .38 * (1. - .7 * smoothstep(.45, .8, c.g));
  vec3 mask = 1. - tint + tint * vec3(stripe == 0., stripe == 1., stripe == 2.);
  float line = 1. - .12 * step(.5, q.y);
  vec2 gap = step(q, vec2(1.5 / uSize));
  float edge = 1. - .5 * c.a * max(gap.x, gap.y);
  vec3 crt = c.rgb * mask * 1.03 / (1. - tint * .667) * line * edge;
  o = vec4(mix(c.rgb, crt, c.a * .95), 1.);
}`;

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const oklab = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
};

export default function WaveMosaic({ light }: { light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const goal = useRef(light);

  useEffect(() => {
    goal.current = light;
  }, [light]);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return; // the stylesheet's plain gradient shows instead

    const build = (frag: string) => {
      const prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        gl.attachShader(prog, shader);
      }
      gl.bindAttribLocation(prog, 0, 'p');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(prog)!.map(s => gl.getShaderInfoLog(s)).join('\n');
        throw new Error(`WaveMosaic shader: ${gl.getProgramInfoLog(prog)}\n${logs}`);
      }
      return { prog, at: (name: string) => gl.getUniformLocation(prog, name) };
    };

    const texts = [...document.querySelectorAll('.intro-text, .label, section:not(.intro) > :not(.projects)')];

    let waves: ReturnType<typeof build>, screen: ReturnType<typeof build>;
    try {
      waves = build(waveShader(texts.length));
      screen = build(SCREEN);
    } catch (error) {
      console.error(error);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tiles = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tiles);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const target = gl.createFramebuffer();
    const lab = STOPS.flatMap(oklab);

    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let seams = [0, 0, 0, 0];
    let half = 1;
    let text: number[] = [];
    let grid = [1, 1];
    let size = TILE;
    let frame = 0;
    let last = 0;
    let time = 40;
    let intro = calm.matches ? 1 : 0;
    let mode = goal.current ? 1 : 0; // eases between dark (0) and light (1)
    let lastScroll = -1;
    let dirty = true;

    const measure = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      size = Math.round(TILE * dpr);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      grid = [Math.ceil(canvas.width / size), Math.ceil(canvas.height / size)];
      gl.bindTexture(gl.TEXTURE_2D, tiles);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, grid[0], grid[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tiles, 0);

      const boxes = [...document.querySelectorAll('.seam')].map(el => el.getBoundingClientRect());
      seams = boxes.map(b => b.top + b.height / 2 + scrollY);
      while (seams.length < 4) seams.push(1e9); // a page with fewer sections stops short of the last colour
      half = innerHeight * 0.26; // colours change over about half a screen, whatever the gap between sections
      text = texts.flatMap(el => {
        const t = el.getBoundingClientRect();
        return [t.left, t.top + scrollY, t.right, t.bottom + scrollY];
      });
      dirty = true;
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const y = scrollY;
      const wanted = goal.current ? 1 : 0;
      if (y !== lastScroll || mode !== wanted) dirty = true;
      // ambient drift runs at 30fps; scrolling runs at full rate
      if (!dirty && (calm.matches || now - last < 32)) return;

      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      lastScroll = y;
      dirty = false;
      const step = calm.matches ? 1 : dt / 0.6;
      mode += Math.max(-step, Math.min(step, wanted - mode));
      if (!calm.matches) {
        time += dt * (y < seams[0] ? 0.42 : 0.2); // slower behind the reading sections
        intro = Math.min(1, intro + dt / 1.3);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, grid[0], grid[1]);
      gl.useProgram(waves.prog);
      gl.uniform2f(waves.at('uGrid'), grid[0], grid[1]);
      gl.uniform1f(waves.at('uTime'), time);
      gl.uniform1f(waves.at('uScroll'), y);
      gl.uniform1f(waves.at('uIntro'), intro);
      gl.uniform1f(waves.at('uLight'), mode);
      gl.uniform1f(waves.at('uHalf'), half);
      gl.uniform4fv(waves.at('uSeams'), seams);
      gl.uniform4fv(waves.at('uText'), text);
      gl.uniform3fv(waves.at('uLab'), lab);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(screen.prog);
      gl.uniform2f(screen.at('uRes'), canvas.width, canvas.height);
      gl.uniform2f(screen.at('uGrid'), grid[0], grid[1]);
      gl.uniform1f(screen.at('uSize'), size);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('gl');
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', onLost);
    document.documentElement.classList.add('gl'); // shows the canvas, so it has a size to measure
    measure();
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      document.documentElement.classList.remove('gl');
    };
  }, []);

  return <canvas ref={ref} className="waves" aria-hidden="true" />;
}

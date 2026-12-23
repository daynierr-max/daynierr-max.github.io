// Escena isométrica "Night Ops" (SVG generado por código) y tarjetas-objeto (vista móvil).
import type { Lang, SectionId } from '../types.ts';
import { CVS, SECTION_ORDER, UI } from '../i18n.ts';
import { esc } from './html.ts';
import { zzPlant } from './zzplant.ts';
import { appIcon } from './icons.ts';
import { monogram } from './squircle.ts';
import {
  box,
  hull,
  onPlaneX,
  onPlaneY,
  onPlaneZ,
  P,
  path2,
  poly,
  screenBounds,
  VIEW_H,
  VIEW_W,
  type V2,
} from './iso.ts';

const W = 11; // ancho de la sala (x)
const D = 11; // fondo de la sala (y)
const H = 6.4; // altura de pared

const C = {
  floor: '#101b36',
  floorLine: '#1b2b52',
  wallR: '#16244a',
  wallL: '#111d3d',
  trim: '#2a3d6e',
  furniture: '#233259',
  dark: '#0c1427',
  screen: '#061122',
  bezel: '#0a1122',
  cyan: '#34e0ff',
  amber: '#ffb547',
  teal: '#1f8ea3',
  skin: '#c98d6a',
  hair: '#17110d',
};

// Caja(s) de mundo de cada objeto: definen la zona clicable (hotspot).
type WBox = [number, number, number, number, number, number];
const HOTSPOTS: Record<SectionId, { boxes: WBox[]; z: number; beacon?: number }> = {
  projects: { boxes: [[0.8, 0, 2.6, 3.8, 0, 4.8]], z: 1 },
  ai: { boxes: [[4.4, 0, 2.6, 7.6, 0, 4.8]], z: 1 },
  certs: { boxes: [[8.1, 0, 2.4, 10.4, 0, 4.6]], z: 1 },
  contact: { boxes: [[0, 3.9, 1.8, 0, 6.9, 5.0]], z: 1 },
  experience: { boxes: [[0, 1.0, 0, 1.15, 3.4, 4.2]], z: 2 },
  about: { boxes: [[4.2, 3.6, 0, 8.2, 5.4, 2.6], [5.8, 5.8, 0, 6.9, 6.9, 3.0]], z: 2 },
  terminal: { boxes: [[9.2, 4.4, 2.3, 10.9, 4.4, 3.7]], z: 3 },
  security: { boxes: [[9.1, 7.4, 0, 10.1, 8.4, 3.5]], z: 3, beacon: 80 },
  infra: { boxes: [[0.15, 8.3, 0, 1.45, 10, 4.6]], z: 3 },
};

// Pseudoaleatorio determinista: la escena es idéntica en cada build.
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

const defs = `<defs>
  <linearGradient id="g-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16264e"/><stop offset="1" stop-color="#0a1328"/></linearGradient>
  <linearGradient id="g-wallR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1a38"/><stop offset="1" stop-color="#1a2b58"/></linearGradient>
  <linearGradient id="g-wallL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1631"/><stop offset="1" stop-color="#152347"/></linearGradient>
  <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a5c"/><stop offset=".45" stop-color="#5a3f86"/><stop offset=".75" stop-color="#e2785c"/><stop offset="1" stop-color="#ffc47a"/></linearGradient>
  <linearGradient id="g-beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc47a" stop-opacity=".34"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></linearGradient>
  <radialGradient id="g-pool"><stop offset="0" stop-color="#ffc47a" stop-opacity=".3"/><stop offset="1" stop-color="#ffc47a" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-cyanglow"><stop offset="0" stop-color="#34e0ff" stop-opacity=".32"/><stop offset="1" stop-color="#34e0ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-sun"><stop offset="0" stop-color="#fff1d0"/><stop offset=".35" stop-color="#ffd08a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9e5e" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-shield" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34e0ff" stop-opacity=".45"/><stop offset="1" stop-color="#34e0ff" stop-opacity=".08"/></linearGradient>
  <linearGradient id="g-cone" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#34e0ff" stop-opacity=".35"/><stop offset="1" stop-color="#34e0ff" stop-opacity="0"/></linearGradient>
  <linearGradient id="tf-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0a57f"/><stop offset="1" stop-color="#b8795a"/></linearGradient>
  <linearGradient id="tf-shirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a6a9e"/><stop offset="1" stop-color="#2c4470"/></linearGradient>
  <linearGradient id="tf-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e3f66"/><stop offset="1" stop-color="#1b2644"/></linearGradient>
  <linearGradient id="g-patch" gradientUnits="userSpaceOnUse" x1="541" y1="640.6" x2="815" y2="792"><stop offset="0" stop-color="#ffd08a" stop-opacity=".42"/><stop offset="1" stop-color="#ffb547" stop-opacity=".2"/></linearGradient>
  <filter id="f-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>
  <linearGradient id="sh-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
  <linearGradient id="sh-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="g-ao"><stop offset="0" stop-color="#01030a" stop-opacity=".62"/><stop offset=".6" stop-color="#01030a" stop-opacity=".22"/><stop offset="1" stop-color="#01030a" stop-opacity="0"/></radialGradient>
  <filter id="f-bloom" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
  <linearGradient id="g-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9cff" stop-opacity=".1"/><stop offset=".7" stop-color="#7f9cff" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-warm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffcf8f" stop-opacity=".42"/><stop offset=".55" stop-color="#ffb37a" stop-opacity=".2"/><stop offset="1" stop-color="#ffd29a" stop-opacity=".08"/></linearGradient>
</defs>`;

function room(): string {
  const grid: string[] = [];
  for (let i = 1; i < W; i++) {
    const [a, b] = [P(i, 0), P(i, D)];
    grid.push(`M${a[0]},${a[1]}L${b[0]},${b[1]}`);
  }
  for (let j = 1; j < D; j++) {
    const [a, b] = [P(0, j), P(W, j)];
    grid.push(`M${a[0]},${a[1]}L${b[0]},${b[1]}`);
  }
  return `<g class="room">
  ${box(0, 0, -0.4, W, D, 0.4, { top: C.floor, left: '#0b1430', right: '#08102a' }, '', false)}
  ${poly([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], 'url(#g-floor)')}
  <path d="${grid.join('')}" stroke="${C.floorLine}" stroke-width="1.2" opacity=".55" fill="none"/>
  ${box(-0.35, -0.35, 0, W + 0.35, 0.35, H, { top: C.trim, left: 'url(#g-wallR)', right: '#1d2d5c' }, '', false)}
  ${box(-0.35, 0, 0, 0.35, D, H, { top: C.trim, left: '#1d2d5c', right: 'url(#g-wallL)' }, '', false)}
  ${poly([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]], 'url(#g-haze)')}
  ${poly([[0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H]], 'url(#g-haze)')}
  ${poly([[0, 0, 0], [W, 0, 0], [W, 0, 0.28], [0, 0, 0.28]], '#0d1733')}
  ${poly([[0, 0, 0], [0, D, 0], [0, D, 0.28], [0, 0, 0.28]], '#0a1430')}
</g>`;
}

// Sombra de contacto: elipse con degradado radial sobre el suelo (sin filtros de desenfoque).
function ao(x: number, y: number, w: number, d: number, k = 1): string {
  return `<g transform="${onPlaneZ(x - 0.25 * k, y - 0.25 * k, 0.004)}"><ellipse cx="${((w / 2 + 0.25 * k) * 100).toFixed(0)}" cy="${((d / 2 + 0.25 * k) * 100).toFixed(0)}" rx="${((w / 2 + 0.45 * k) * 100).toFixed(0)}" ry="${((d / 2 + 0.45 * k) * 100).toFixed(0)}" fill="url(#g-ao)"/></g>`;
}

function contactShadows(): string {
  return `<g class="ao">${ao(0.02, 1.0, 1.13, 2.4)}${ao(0.15, 8.3, 1.3, 1.7)}${ao(9.1, 7.4, 1.0, 1.0, 0.7)}${ao(10.0, 1.4, 0.7, 0.7, 0.5)}</g>`;
}

function neon(): string {
  const text = (extra: string) =>
    `<text x="0" y="30" font-family="ui-monospace,Menlo,monospace" font-weight="700" font-size="26" letter-spacing="5" ${extra}>NIGHT OPS</text>`;
  return `<g class="neon" transform="${onPlaneY(1.15, 0.02, 2.12)}" opacity=".78">
  ${text(`fill="${C.cyan}" opacity=".55" filter="url(#f-bloom)"`)}
  ${text(`fill="#c6f7ff" stroke="${C.cyan}" stroke-width=".8"`)}
</g>`;
}

// ── Ventana al amanecer (contacto) + haz de luz volumétrico ──
const WIN = { y0: 3.9, y1: 6.9, z0: 1.8, z1: 5.0 };
function windowObj(): string {
  const r = rng(7);
  const city: string[] = [];
  let x = 0;
  while (x < 300) {
    const w = 18 + r() * 26;
    const h = 30 + r() * 70;
    city.push(`<rect x="${x.toFixed(1)}" y="${(320 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`);
    for (let wy = 320 - h + 8; wy < 312; wy += 12)
      for (let wx = x + 4; wx < x + w - 5; wx += 8) if (r() > 0.72) city.push(`<rect class="lit" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="3" height="4"/>`);
    x += w + 2;
  }
  return `<g id="obj-contact" class="obj">
  <ellipse cx="${P(0, 5.4, 3.4)[0] + 40}" cy="${P(0, 5.4, 3.4)[1]}" rx="210" ry="190" fill="url(#g-pool)" class="win-glow"/>
  <g transform="${onPlaneX(0.02, WIN.y1, WIN.z1)}">
    <rect x="-16" y="-16" width="332" height="352" rx="4" fill="${C.trim}"/>
    <rect x="0" y="0" width="300" height="320" fill="url(#g-sky)"/>
    <circle cx="196" cy="300" r="110" fill="url(#g-sun)" class="sun"/>
    <circle cx="196" cy="300" r="34" fill="#fff1d0"/>
    <g fill="#0a1226">${city.join('')}</g>
    <rect x="146" y="0" width="8" height="320" fill="${C.trim}"/>
    <rect x="0" y="150" width="300" height="8" fill="${C.trim}"/>
    <polygon points="12,10 70,10 20,140 12,140" fill="#fff" opacity=".06"/>
    <g class="win-pane"><rect x="154" y="0" width="146" height="320" fill="#9fc6ff" opacity=".1"/><rect x="154" y="0" width="146" height="320" fill="none" stroke="${C.trim}" stroke-width="6"/></g>
    <rect x="-22" y="320" width="344" height="16" rx="2" fill="#2e4379"/>
  </g>
</g>`;
}

// Volumen del haz a la hora del render estático (atardecer). El ciclo día/noche lo
// recalcula en vivo con la posición real del sol; la mancha en el suelo vive en #obj-about.
const BEAM_VOL: V2[] = [[301, 320.5], [475, 233.5], [902, 748.5], [728, 835.5], [454, 684.1], [301, 499.5]];
export const BEAM_PATCH = '628,597.1 902,748.5 728,835.5 454,684.1';

function beam(): string {
  const vol = BEAM_VOL;
  const xs = vol.map((p) => p[0]);
  const ys = vol.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const inside = (px: number, py: number) => {
    let c = false;
    for (let i = 0, j = vol.length - 1; i < vol.length; j = i++) {
      const [xi, yi] = vol[i];
      const [xj, yj] = vol[j];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const r = rng(42);
  const dust: string[] = [];
  let guard = 0;
  while (dust.length < 22 && guard++ < 500) {
    const px = minX + r() * (maxX - minX);
    const py = minY + r() * (maxY - minY);
    if (!inside(px, py)) continue;
    const i = dust.length;
    dust.push(
      `<circle class="dust" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(1 + r() * 1.8).toFixed(1)}" style="--i:${i};--dx:${(r() * 30 - 10).toFixed(0)}px;--dy:${(-10 - r() * 26).toFixed(0)}px"/>`,
    );
  }
  return `<g id="beam" class="beam">
  <polygon points="${path2(vol)}" fill="url(#g-beam)" class="beam-vol"/>
  <g fill="#ffe2b0">${dust.join('')}</g>
</g>`;
}

// ── Estantería con carpetas (experiencia) ──
function bookshelf(): string {
  const years = [...CVS.es.experience].reverse().map((j) => j.start.slice(0, 4));
  const r = rng(3);
  const shelves = [0, 1, 2, 3].map((s) => 20 + s * 100);
  const books: string[] = [];
  const palette = ['#2c4a86', '#1e6f86', '#5a3f86', '#8a5a2b', '#2f3d62', '#6b7b99'];
  shelves.forEach((top, s) => {
    let x = 16;
    const bottom = top + 92;
    if (s === 1 || s === 2) {
      // dos carpetas de experiencia por estante
      for (let k = 0; k < 2; k++) {
        const i = (s - 1) * 2 + k;
        books.push(`<g class="folder" style="--i:${i}"><rect x="${x}" y="${bottom - 78}" width="34" height="78" rx="2" fill="${i % 2 ? C.amber : C.cyan}"/><rect x="${x + 6}" y="${bottom - 66}" width="22" height="14" fill="#0b1427" opacity=".75"/><text x="${x + 17}" y="${bottom - 55}" font-size="10" font-family="ui-monospace,Menlo,monospace" text-anchor="middle" fill="#e8eef8">${years[i] ?? ''}</text></g>`);
        x += 38;
      }
    }
    while (x < 214) {
      const w = 10 + r() * 14;
      const h = 48 + r() * 34;
      if (x + w > 222) break;
      const lean = r() > 0.85;
      books.push(`<rect x="${x.toFixed(1)}" y="${(bottom - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${palette[Math.floor(r() * palette.length)]}"${lean ? ` transform="rotate(8 ${x.toFixed(1)} ${bottom})"` : ''}/>`);
      x += w + 2 + (lean ? 6 : 0);
    }
  });
  return `<g id="obj-experience" class="obj">
  ${box(0.02, 1.0, 0, 1.13, 2.4, 4.2, { top: '#34466f', left: '#1b2848', right: C.dark })}
  <g transform="${onPlaneX(1.15, 3.4, 4.2)}">
    <rect x="0" y="0" width="240" height="420" fill="#0a1122"/>
    <rect x="0" y="0" width="10" height="420" fill="#26375f"/><rect x="230" y="0" width="10" height="420" fill="#26375f"/>
    ${shelves.map((t) => `<rect x="0" y="${t + 92}" width="240" height="9" fill="#2c3f6b"/>`).join('')}
    <rect x="0" y="0" width="240" height="12" fill="#2c3f6b"/>
    ${books.join('')}
  </g>
</g>`;
}

// ── Rack de servidores (infraestructura) ──
function rack(): string {
  const units: string[] = [];
  const ledColors = [C.cyan, '#7dff9b', C.amber];
  for (let u = 0; u < 10; u++) {
    const y = 16 + u * 43;
    units.push(`<rect x="10" y="${y}" width="150" height="36" rx="2" fill="#141e36"/>
    <path d="M22 ${y + 12}h70M22 ${y + 18}h70M22 ${y + 24}h70" stroke="#26345a" stroke-width="2"/>
    ${[0, 1, 2].map((k) => `<circle class="led" cx="${118 + k * 12}" cy="${y + 18}" r="3.4" fill="${ledColors[(u + k) % 3]}" style="--i:${u * 3 + k}"/>`).join('')}`);
  }
  return `<g id="obj-infra" class="obj">
  <ellipse cx="${P(1.2, 9.2)[0]}" cy="${P(1.2, 9.2)[1]}" rx="120" ry="40" fill="url(#g-cyanglow)" opacity=".7"/>
  ${box(0.15, 8.3, 0, 1.3, 1.7, 4.6, { top: '#2a3a63', left: '#18223d', right: '#0d1528' })}
  <g transform="${onPlaneX(1.45, 10, 4.6)}">
    <rect x="4" y="6" width="162" height="448" rx="3" fill="#070c18"/>
    <rect x="104" y="18" width="48" height="420" rx="10" fill="${C.cyan}" opacity=".22" filter="url(#f-bloom)"/>
    ${units.join('')}
    <rect class="rack-alarm" x="4" y="6" width="162" height="448" rx="3" fill="#ff3b30"/>
  </g>
</g>`;
}

// ── Pantallas de pared ──
function wallScreen(id: SectionId, x: number, w: number, content: string): string {
  const c = P(x + w / 200, 0, 3.7);
  return `<g id="obj-${id}" class="obj">
  <ellipse cx="${c[0]}" cy="${c[1]}" rx="${w * 0.75}" ry="${w * 0.55}" fill="url(#g-cyanglow)" class="screen-glow"/>
  <g transform="${onPlaneY(x, 0.03, 4.8)}">
    <rect x="-4" y="-4" width="${w + 8}" height="228" rx="8" fill="${C.cyan}" opacity=".3" filter="url(#f-bloom)"/>
    <rect x="-10" y="-10" width="${w + 20}" height="240" rx="6" fill="${C.bezel}"/>
    <rect x="0" y="0" width="${w}" height="220" fill="${C.screen}"/>
    <g class="flicker">${content}</g>
    <rect class="screen-dim" x="0" y="0" width="${w}" height="220" fill="#05070f"/>
  </g>
</g>`;
}

function rrg(): string {
  const mono = 'font-family="ui-monospace,Menlo,monospace" font-size="9"';
  return wallScreen(
    'projects',
    0.8,
    300,
    `<rect x="0" y="0" width="150" height="110" fill="#0f2d57" opacity=".55"/>
    <rect x="150" y="0" width="150" height="110" fill="#0f4436" opacity=".55"/>
    <rect x="150" y="110" width="150" height="110" fill="#4a3a10" opacity=".5"/>
    <rect x="0" y="110" width="150" height="110" fill="#4a1426" opacity=".5"/>
    <path d="M150 8V212M8 110H292" stroke="#3a5d93" stroke-width="1.5"/>
    <g ${mono} fill="#9fb0c9"><text x="8" y="14">IMPROVING</text><text x="292" y="14" text-anchor="end">LEADING</text><text x="292" y="212" text-anchor="end">WEAKENING</text><text x="8" y="212">LAGGING</text></g>
    <path d="M70 170C52 120 96 72 150 64S252 84 244 144 188 196 160 164" fill="none" stroke="#6b7b99" stroke-width="2" opacity=".35" transform="translate(12 -20) scale(.8)"/>
    <path class="rrg-path" pathLength="1" d="M70 170C52 120 96 72 150 64S252 84 244 144 188 196 160 164" fill="none" stroke="${C.amber}" stroke-width="3" stroke-linecap="round"/>
    <circle class="rrg-dot" cx="160" cy="164" r="6" fill="${C.amber}"/>
    <text x="8" y="28" ${mono} fill="${C.cyan}">RRG · 12w</text>`,
  );
}

function nodes(): string {
  const n: [number, number, string][] = [
    [160, 110, 'MCP'],
    [60, 50, 'Claude'],
    [260, 48, 'FastMCP'],
    [58, 172, 'Python'],
    [262, 172, 'SQLite'],
    [160, 28, 'Ollama'],
    [160, 196, 'Gemini'],
  ];
  const edges: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 5], [2, 5], [3, 6], [4, 6]];
  return wallScreen(
    'ai',
    4.4,
    320,
    `<g stroke="#27416f" stroke-width="2">${edges.map(([a, b]) => `<line x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}"/>`).join('')}</g>
    <g stroke="${C.cyan}" stroke-width="3" stroke-linecap="round">${edges
      .map(([a, b], i) => `<line class="edge" style="--i:${i}" x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}"/>`)
      .join('')}</g>
    ${n
      .map(
        ([x, y, t], i) =>
          `<g class="node" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${i ? 9 : 20}" fill="${i ? '#0d2446' : '#0e3a52'}" stroke="${i ? C.cyan : C.amber}" stroke-width="2"/><text x="${x}" y="${i ? y + (y > 110 ? -14 : 22) : y + 4}" font-family="ui-monospace,Menlo,monospace" font-size="${i ? 10 : 11}" font-weight="700" text-anchor="middle" fill="${i ? '#bfe9ff' : C.amber}">${t}</text></g>`,
      )
      .join('')}`,
  );
}

// ── Tablón de corcho (certificaciones) ──
function corkboard(): string {
  const r = rng(11);
  const specks = Array.from({ length: 60 }, () => `<circle cx="${(8 + r() * 214).toFixed(0)}" cy="${(8 + r() * 204).toFixed(0)}" r="${(0.8 + r() * 1.4).toFixed(1)}"/>`).join('');
  const papers: [number, number, number, number, number][] = [
    [18, 18, 70, 52, -4],
    [100, 14, 60, 76, 3],
    [168, 24, 50, 60, -2],
    [22, 90, 64, 80, 2],
    [96, 104, 74, 54, -3],
    [176, 100, 44, 90, 4],
  ];
  const pins = [C.amber, C.cyan, '#ff6b6b', '#7dff9b', C.amber, C.cyan];
  return `<g id="obj-certs" class="obj">
  <g transform="${onPlaneY(8.1, 0.03, 4.6)}">
    <rect x="-10" y="-10" width="250" height="240" rx="4" fill="#4a3522"/>
    <rect x="0" y="0" width="230" height="220" fill="#7a5a3a"/>
    <g fill="#5e4329">${specks}</g>
    ${papers
      .map(
        ([x, y, w, h, rot], i) => `<g transform="rotate(${rot} ${x + w / 2} ${y})">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ece6d8"/>
      <path d="M${x + 8} ${y + 14}h${w - 16}M${x + 8} ${y + 22}h${w - 24}M${x + 8} ${y + 30}h${w - 20}" stroke="#8f9bb0" stroke-width="2"/>
      ${i % 2 === 0 ? `<circle cx="${x + w - 14}" cy="${y + h - 14}" r="7" fill="${C.amber}"/>` : ''}
      <circle class="pin" style="--i:${i}" cx="${x + w / 2}" cy="${y + 4}" r="5" fill="${pins[i]}" stroke="#0008" stroke-width="1"/>
    </g>`,
      )
      .join('')}
  </g>
</g>`;
}

// ── Escritorio, monitores, silla y avatar (sobre mí) ──
function monitorScreen(x: number, seed: number): string {
  const r = rng(seed);
  const colors = [C.cyan, C.amber, '#9fb0c9', '#7dff9b', '#9fb0c9'];
  const lines = Array.from({ length: 7 }, (_, i) => {
    const indent = Math.floor(r() * 3) * 10;
    return `<rect class="code" style="--i:${i}" x="${10 + indent}" y="${12 + i * 11}" width="${(30 + r() * 80).toFixed(0)}" height="5" rx="2" fill="${colors[Math.floor(r() * colors.length)]}"/>`;
  }).join('');
  return `<g transform="${onPlaneY(x + 0.05, 3.905, 2.5)}"><rect x="-2" y="-2" width="154" height="94" rx="4" fill="${C.cyan}" opacity=".26" filter="url(#f-bloom)"/><rect x="0" y="0" width="150" height="90" fill="${C.screen}"/><g class="flicker">${lines}</g><rect class="screen-dim" x="0" y="0" width="150" height="90" fill="#05070f"/></g>`;
}

function avatar(): string {
  const [ax, ay] = P(6.35, 6.25, 1.0);
  return `<g class="avatar" transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)})">
  <g class="torso">
    <path d="M-27 2 L27 2 Q33 -38 30 -64 Q2 -86 -29 -68 Q-31 -30 -27 2 Z" fill="url(#tf-shirt)"/>
    <path d="M-29 -68 Q-31 -30 -27 2 L-18 2 Q-22 -34 -19 -66 Z" fill="#ffffff" opacity=".08"/>
    <path d="M-8 -73 Q3 -62 14 -74" stroke="#22375c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="-2" y="-48" width="20" height="14" rx="4" fill="#1b2744"/>
    <text x="8" y="-37.5" font-family="ui-monospace,monospace" font-size="10" font-weight="700" fill="${C.cyan}" text-anchor="middle">&gt;_</text>
  </g>
  <g class="arm arm-type">${limb([24, -66], [48, -45], [88, -58], FAR, true)}</g>
  <g class="arm arm-left">${limb([-20, -62], [4, -41], [64, -61], NEAR, true)}</g>
  <g class="arm arm-stretch">
    ${limb([-20, -62], [-30, -97], [-26, -134], NEAR)}
    ${limb([24, -66], [34, -101], [30, -138], FAR)}
  </g>
  <g class="arm arm-wave">${limb([24, -66], [49, -93], [57, -127], FAR)}</g>
</g>`;
}

// Brazos de figura de juguete: manga y antebrazo cónicos (más anchos en el codo que en la
// muñeca), sombra inferior para dar volumen y mano tipo manopla con pulgar. El brazo lejano
// va más oscuro y detrás del cercano, para que se lea la profundidad.
type Pt = [number, number];
type Tone = { sleeve: string; sleeveShade: string; skin: string; skinShade: string };
const NEAR: Tone = { sleeve: '#3b5a8c', sleeveShade: '#24385f', skin: '#d9a07a', skinShade: '#9e6648' };
const FAR: Tone = { sleeve: '#2a4170', sleeveShade: '#1a2847', skin: '#bb8260', skinShade: '#83523a' };
const f1 = (n: number) => n.toFixed(1);

// Piernas sentadas (mira hacia −y, a los monitores): pantalón negro y tenis del color de la
// camiseta con suela blanca. En mundo isométrico; las espinillas y los tenis se pintan antes del
// asiento (quedan detrás de su borde) y los muslos, después (apoyan encima).
const PANTS = { fill: '#1d1f26', shade: '#0b0c10' };
const SHOE = { upper: '#4a6a9e', upperShade: '#2c4470', sole: '#f4f5f7', soleShade: '#b9bfcb' };

function legs(part: 'lower' | 'upper'): string {
  // Primero la pierna lejana (x menor), luego la cercana.
  return [6.17, 6.53]
    .map((x) => {
      const hip = P(x, 6.2, 1.1);
      const knee = P(x, 5.47, 1.12);
      const ankle = P(x, 5.36, 0.16);
      if (part === 'upper') {
        return `${taper(hip, knee, 17, 15, PANTS.shade, 2.2)}${taper(hip, knee, 16, 14, PANTS.fill)}
          <path d="M${f1(hip[0])} ${f1(hip[1] - 6.5)} L${f1(knee[0])} ${f1(knee[1] - 5.5)}" stroke="#fff" stroke-opacity=".1" stroke-width="2" stroke-linecap="round"/>`;
      }
      const heel = P(x, 5.44, 0.05);
      const toe = P(x, 5.0, 0.05);
      const heelUp = P(x, 5.42, 0.15);
      const toeUp = P(x, 5.06, 0.1);
      const lace = (t: number) => P(x, 5.3 - t * 0.09, 0.2 - t * 0.025);
      return `<ellipse cx="${f1((heel[0] + toe[0]) / 2)}" cy="${f1((heel[1] + toe[1]) / 2 + 5)}" rx="20" ry="4.5" fill="#000" opacity=".3"/>
        ${taper(knee, ankle, 14, 11, PANTS.shade, 1.6)}${taper(knee, ankle, 13, 10, PANTS.fill)}
        ${taper(heel, toe, 10, 9, SHOE.soleShade, 2)}${taper(heel, toe, 10, 9, SHOE.sole)}
        ${taper(heelUp, toeUp, 13, 10, SHOE.upperShade, 1.2)}${taper(heelUp, toeUp, 12, 9, SHOE.upper)}
        <path d="M${f1(toeUp[0] - 4)} ${f1(toeUp[1] - 3)} q4 -1 6 1" stroke="#fff" stroke-opacity=".25" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        ${[0, 1, 2].map((t) => { const [lx, ly] = lace(t); return `<path d="M${f1(lx - 2.6)} ${f1(ly - 1.4)} L${f1(lx + 2.6)} ${f1(ly + 1.4)}" stroke="${SHOE.sole}" stroke-width="1.4" stroke-linecap="round"/>`; }).join('')}`;
    })
    .join('');
}

function taper(a: Pt, b: Pt, wa: number, wb: number, fill: string, dy = 0): string {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / l;
  const ny = (b[0] - a[0]) / l;
  const p = (q: Pt, w: number, s: number) => `${f1(q[0] + (nx * w * s) / 2)} ${f1(q[1] + (ny * w * s) / 2 + dy)}`;
  return `<g fill="${fill}"><path d="M${p(a, wa, 1)} L${p(b, wb, 1)} L${p(b, wb, -1)} L${p(a, wa, -1)} Z"/><circle cx="${f1(a[0])}" cy="${f1(a[1] + dy)}" r="${f1(wa / 2)}"/><circle cx="${f1(b[0])}" cy="${f1(b[1] + dy)}" r="${f1(wb / 2)}"/></g>`;
}

function limb(shoulder: Pt, elbow: Pt, wrist: Pt, t: Tone, onDesk = false): string {
  const dx = wrist[0] - elbow[0];
  const dy = wrist[1] - elbow[1];
  const l = Math.hypot(dx, dy);
  const hx = wrist[0] + (dx / l) * 6;
  const hy = wrist[1] + (dy / l) * 6;
  const ang = f1((Math.atan2(dy, dx) * 180) / Math.PI);
  const cuff = (s: number) => `${f1(elbow[0] - (dy / l) * 6.5 * s)} ${f1(elbow[1] + (dx / l) * 6.5 * s)}`;
  return `${onDesk ? `<ellipse cx="${f1(hx + 1)}" cy="${f1(hy + 7)}" rx="11" ry="3.2" fill="#000" opacity=".28"/>` : ''}
    ${taper(elbow, wrist, 12.5, 9, t.skinShade, 2.2)}${taper(elbow, wrist, 11.5, 8, t.skin)}
    <g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${ang})">
      <ellipse cx="0.8" cy="1.8" rx="8.6" ry="6.6" fill="${t.skinShade}"/>
      <ellipse cx="0" cy="0" rx="8.2" ry="6.2" fill="${t.skin}"/>
      <ellipse cx="-2.5" cy="-5.4" rx="3.6" ry="2.3" fill="${t.skin}" stroke="${t.skinShade}" stroke-width=".8" transform="rotate(-28 -2.5 -5.4)"/>
      <ellipse cx="-0.5" cy="-2" rx="4.2" ry="1.6" fill="#fff" opacity=".2"/>
    </g>
    ${taper(shoulder, elbow, 17, 14, t.sleeveShade, 2.2)}${taper(shoulder, elbow, 16, 13, t.sleeve)}
    <path d="M${cuff(1)} L${cuff(-1)}" stroke="${t.sleeveShade}" stroke-width="2.4" stroke-linecap="round"/>`;
}

function head(): string {
  const [ax, ay] = P(6.35, 6.25, 1.0);
  return `<g class="head" transform="translate(${(ax + 10).toFixed(1)} ${(ay - 102).toFixed(1)})"><g class="head-inner">
  <rect x="-7" y="14" width="14" height="12" rx="3" fill="#a86f4f"/>
  <rect x="-23" y="-20" width="46" height="44" rx="16" fill="url(#tf-skin)"/>
  <ellipse cx="-2" cy="-6" rx="12" ry="7" fill="#ffffff" opacity=".18"/>
  <path d="M-23 2 L-23 8 Q-22 26 0 26 Q20 26 23 10 L23 4 Q17 12 12 9 Q6 13 2 9 Q-6 12 -12 6 Q-18 4 -23 2 Z" fill="#2b1a10"/>
  <path d="M8 13 Q13 16 18 12" stroke="#e7b89a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="13" cy="1" rx="2.8" ry="3.6" fill="#1a1410"/>
  <circle cx="14" cy="0" r="1" fill="#ffffff"/>
  <path d="M8 -6 Q13 -9 18 -6" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <g class="face">
    <path d="M5 10 Q13 21 21 9 Z" fill="#ffffff" stroke="#5a2a1c" stroke-width="1.6" stroke-linejoin="round"/>
  </g>
  <path d="M-25 -4 Q-25 -32 0 -32 Q25 -32 25 -6 L25 -4 Z" fill="url(#tf-cap)"/>
  <path d="M14 -9 Q34 -12 42 -3 Q31 2 14 -1 Z" fill="#16213b"/>
  <rect x="-25" y="-8" width="50" height="5" rx="2" fill="#16213b"/>
  <circle cx="8" cy="-18" r="7" fill="#d7dde8" stroke="#16213b" stroke-width="1.4"/>
  <circle cx="8" cy="-18" r="4" fill="none" stroke="#2e3f66" stroke-width="1.2"/>
  <path d="M-26 -2 A26 28 0 0 1 20 -24" stroke="#0f1830" stroke-width="5" fill="none" stroke-linecap="round"/>
  <ellipse cx="-22" cy="3" rx="7.5" ry="10.5" fill="#1b2745"/>
  <ellipse cx="-21" cy="3" rx="5.5" ry="8.5" fill="${C.cyan}"/>
</g></g>`;
}

// Aviso sobre la cabeza del avatar (solo visible en «Simular una incidencia»).
function bubble(): string {
  const [x, y] = P(6.35, 6.25, 1.0);
  return `<g class="inc-bubble" transform="translate(${(x - 34).toFixed(1)} ${(y - 158).toFixed(1)})"><g class="inc-pop"><path d="M-17 -20h34a8 8 0 0 1 8 8v22a8 8 0 0 1 -8 8h-8l-2 11 -11 -11h-13a8 8 0 0 1 -8 -8v-22a8 8 0 0 1 8 -8Z" fill="#ff453a"/><path d="M0 -12v13" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="10" r="3" fill="#fff"/></g></g>`;
}

function deskArea(): string {
  const leg = (x: number, y: number) => box(x, y, 0, 0.12, 0.12, 1.2, '#0e172d');
  // Alfombra y mancha de sol en su propia capa (mismo orden de pintado: alfombra → luz → escritorio).
  // Así el halo del hover de «Sobre mí» no envuelve la alfombra entera (coste de filtro y aspecto).
  return `<g class="floor-layer">
  <g transform="${onPlaneZ(3.5, 3.1, 0.01)}"><ellipse cx="260" cy="210" rx="270" ry="200" fill="#16244a" stroke="#22386b" stroke-width="3"/></g>
  <g class="beam-patch-wrap"><polygon class="beam-patch" points="${BEAM_PATCH}" fill="url(#g-patch)" filter="url(#f-soft)"/></g>
  <g class="ao">${ao(4.2, 3.6, 4.0, 1.8, 0.6)}${ao(5.85, 5.85, 1.0, 0.95, 0.5)}</g>
</g>
<g id="obj-about" class="obj">
  ${leg(4.3, 3.7)}${leg(8.0, 3.7)}
  ${box(6.95, 3.75, 0, 1.15, 1.5, 1.2, '#1c2848')}
  ${box(4.2, 3.6, 1.2, 4.0, 1.8, 0.12, C.furniture)}
  ${leg(4.3, 5.25)}
  ${box(5.25, 3.9, 1.32, 0.2, 0.2, 0.3, '#0e162b')}${box(7.05, 3.9, 1.32, 0.2, 0.2, 0.3, '#0e162b')}
  ${box(4.55, 3.8, 1.55, 1.6, 0.1, 1.0, C.bezel)}${monitorScreen(4.55, 5)}
  ${box(6.35, 3.8, 1.55, 1.6, 0.1, 1.0, C.bezel)}${monitorScreen(6.35, 9)}
  <g transform="${onPlaneZ(4.5, 3.95, 1.33)}"><rect width="340" height="70" fill="${C.cyan}" opacity=".07"/></g>
  ${box(5.7, 4.55, 1.32, 1.3, 0.45, 0.05, '#1a2744')}
  <g transform="${onPlaneZ(5.75, 4.6, 1.38)}" fill="#2b3b66">${Array.from({ length: 3 }, (_, r) => Array.from({ length: 10 }, (_, c) => `<rect x="${c * 12 + 2}" y="${r * 11 + 3}" width="9" height="8" rx="1"/>`).join('')).join('')}</g>
  ${box(7.35, 4.7, 1.32, 0.18, 0.28, 0.04, '#26365f')}
  ${box(7.68, 4.47, 1.32, 0.24, 0.24, 0.32, '#d9cdb8')}
  <path class="steam" d="M${P(7.8, 4.59, 1.7).map((n) => n.toFixed(1)).join(' ')}q6 -10 0 -18q-6 -8 0 -16" stroke="#cfd8e8" stroke-width="2" fill="none" opacity=".45"/>
  <g transform="${onPlaneZ(5.8, 5.8, 0.02)}"><ellipse cx="55" cy="55" rx="60" ry="60" fill="#0a1226" opacity=".7"/></g>
  ${legs('lower')}
  ${box(6.25, 6.2, 0, 0.18, 0.18, 0.85, '#0e162b')}
  ${box(5.85, 5.85, 0.85, 1.0, 0.95, 0.16, '#22325a')}
  ${legs('upper')}
  ${avatar()}
  ${box(5.9, 6.75, 1.0, 0.9, 0.14, 1.12, '#22325a')}
  ${head()}
  ${bubble()}
</g>`;
}

// ── Escudo holográfico (ciberseguridad) ──
function shield(): string {
  const [cx, cy] = P(9.6, 7.9, 2.45);
  const top: V2[] = [P(9.15, 7.45, 0.56), P(10.05, 7.45, 0.56), P(10.05, 8.35, 0.56), P(9.15, 8.35, 0.56)];
  const cone = hull([...top, [cx - 40, cy - 30], [cx + 40, cy - 30]]);
  return `<g id="obj-security" class="obj">
  ${box(9.1, 7.4, 0, 1.0, 1.0, 0.55, { top: '#2b3d6b', left: '#1a2748', right: '#101a33' })}
  <g transform="${onPlaneZ(9.2, 7.5, 0.56)}"><ellipse cx="40" cy="40" rx="36" ry="36" fill="${C.cyan}" opacity=".55" class="emitter"/></g>
  <polygon points="${path2(cone)}" fill="url(#g-cone)" class="cone"/>
  <g class="holo" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})">
    <ellipse class="ring" cx="0" cy="58" rx="46" ry="12" fill="none" stroke="${C.cyan}" stroke-width="2"/>
    <g class="shield-body">
      <path d="M0 -50 L40 -35 L36 10 Q29 36 0 50 Q-29 36 -36 10 L-40 -35 Z" fill="url(#g-shield)" stroke="${C.cyan}" stroke-width="2.5"/>
      <path d="M0 -38 L30 -27 L27 8 Q22 27 0 38 Q-22 27 -27 8 L-30 -27 Z" fill="none" stroke="${C.cyan}" stroke-width="1" opacity=".5"/>
      <g class="lock"><path d="M-9 -4 V-12 A9 9 0 0 1 9 -12 V-4" fill="none" stroke="#dff9ff" stroke-width="3.5"/><rect x="-13" y="-5" width="26" height="20" rx="3" fill="#dff9ff"/><circle cx="0" cy="4" r="3" fill="#0e3a52"/></g>
      <path class="check" d="M-14 2 L-4 12 L16 -10" fill="none" stroke="#7dff9b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <text class="verified" x="0" y="-62" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="13" font-weight="800" letter-spacing="3" fill="#7dff9b">VERIFIED</text>
  </g>
</g>`;
}

// ── Terminal flotante (easter egg) ──
function terminal(): string {
  const [sx, sy] = P(10.05, 4.55, 0);
  return `<g id="obj-terminal" class="obj">
  <ellipse cx="${sx}" cy="${sy}" rx="70" ry="22" fill="url(#g-cyanglow)" class="term-shadow"/>
  <g class="float"><g transform="${onPlaneY(9.2, 4.4, 3.7)}">
    <rect x="0" y="0" width="170" height="120" rx="6" fill="#03101d" opacity=".94" stroke="${C.cyan}" stroke-width="2"/>
    <rect x="0" y="0" width="170" height="18" rx="6" fill="#0d2440"/>
    <circle cx="12" cy="9" r="3.5" fill="#ff6b6b"/><circle cx="24" cy="9" r="3.5" fill="${C.amber}"/><circle cx="36" cy="9" r="3.5" fill="#7dff9b"/>
    <g class="ti" font-family="ui-monospace,Menlo,monospace" font-size="15" font-weight="700"><text class="ti-line" x="10" y="48"></text><text class="ti-line" x="10" y="74"></text></g>
    <g class="ti-idle" font-family="ui-monospace,Menlo,monospace" font-size="12" fill="#bfe9ff">
      <text x="10" y="40"><tspan fill="#7dff9b">$</tspan> whoami</text>
      <text x="10" y="58">daynier</text>
      <text x="10" y="80"><tspan fill="#7dff9b">$</tspan> help</text>
    </g>
    <rect class="cursor" x="10" y="92" width="9" height="14" fill="${C.amber}"/>
  </g></g>
</g>`;
}

export function renderScene(lang: Lang): string {
  const ui = UI[lang];
  const svg = `<svg class="scene-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
${defs}
${room()}
${contactShadows()}
${neon()}
${rrg()}
${nodes()}
${corkboard()}
${windowObj()}
${bookshelf()}
${beam()}
${zzPlant()}
${deskArea()}
${terminal()}
${shield()}
${rack()}
${poly([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], 'url(#g-warm)', 'class="room-warm"')}
${poly([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]], 'url(#g-warm)', 'class="room-warm"')}
${poly([[0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H]], 'url(#g-warm)', 'class="room-warm"')}
<polygon class="room-alarm" points="${path2([P(0, D, H), P(0, 0, H), P(W, 0, H), P(W, 0, 0), P(W, D, 0), P(0, D, 0)])}"/>
</svg>`;
  const pct = (n: number, t: number) => `${((n / t) * 100).toFixed(2)}%`;
  const buttons = SECTION_ORDER.map((id) => {
    const b = screenBounds(HOTSPOTS[id].boxes);
    const s = ui.sections[id];
    return `<button class="hotspot" type="button" data-open="${id}" aria-label="${esc(`${s.title}: ${s.object}`)}" style="left:${pct(b.x, VIEW_W)};top:${pct(b.y, VIEW_H)};width:${pct(b.w, VIEW_W)};height:${pct(b.h, VIEW_H)};z-index:${HOTSPOTS[id].z}${HOTSPOTS[id].beacon ? `;--beacon-y:${HOTSPOTS[id].beacon}%` : ''}"><span class="hs-chip" aria-hidden="true">${id === 'about' ? monogram(22) : appIcon(id, 22)}</span><span class="hs-label" aria-hidden="true">${esc(s.title)}</span></button>`;
  }).join('');
  return `<div class="stage">${svg}<div class="hotspots">${buttons}</div></div>`;
}

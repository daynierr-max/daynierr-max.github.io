// Imagen de cada proyecto en «Vista previa»: captura real o diagrama SVG de su arquitectura.
// Los diagramas salen de los README y del Bicep de cada repositorio (nada inventado).
import type { Lang, Project } from '../types.ts';
import { esc } from './html.ts';

const W = 400;
const H = 220;
const MONO = 'font-family="ui-monospace,Menlo,monospace"';
type T = Record<Lang, string>;

const text = (x: number, y: number, s: string, o = '') => `<text x="${x}" y="${y}" ${o}>${esc(s)}</text>`;
const node = (x: number, y: number, w: number, h: number, title: string, sub = '', cls = '') =>
  `<g class="pa-node ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>${text(x + w / 2, y + h / 2 + (sub ? -2 : 4), title, 'class="pa-t"')}${sub ? text(x + w / 2, y + h / 2 + 13, sub, 'class="pa-s"') : ''}</g>`;
const flow = (d: string) => `<path class="pa-line" d="${d}"/><path class="pa-flow" d="${d}" pathLength="100"/>`;
const svg = (body: string) =>
  `<svg class="pa-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" focusable="false">${body}</svg>`;

function mcp(lang: Lang): string {
  const ro: T = { es: 'solo lectura', en: 'read-only' };
  const q: T = { es: '«¿Cuántas señales de compra hubo hoy en QQQ?»', en: '“How many buy signals did QQQ have today?”' };
  return svg(`${flow('M104 62H138')}${flow('M222 62H262')}${flow('M309 84V126')}${flow('M262 152H222')}
    ${node(16, 40, 88, 44, 'TradingView', 'webhook')}${node(138, 40, 84, 44, 'FastAPI', 'secret · HMAC')}${node(262, 40, 94, 44, 'SQLite', 'alerts.db')}
    ${node(262, 126, 94, 52, 'FastMCP', ro[lang])}
    <g class="pa-node pa-hot"><rect x="16" y="112" width="206" height="80" rx="10"/>${text(30, 131, 'Claude', 'class="pa-t pa-l"')}
      <g ${MONO} class="pa-code">${text(30, 149, 'tv_get_alerts')}${text(30, 164, 'tv_get_stats')}${text(30, 179, 'tv_analyze_signals')}</g></g>
    ${text(200, 211, q[lang], 'class="pa-s"')}`);
}

function azure(lang: Lang): string {
  const t = {
    ssh: { es: 'SSH solo desde mi IP', en: 'SSH from my IP only' },
    deny: { es: 'Internet bloqueado', en: 'Internet denied' },
    alert: { es: 'Alerta CPU > 80 %', en: 'CPU > 80% alert' },
    backup: { es: 'diario · 7 días', en: 'daily · 7 days' },
    state: { es: 'Bicep · plantilla compilada y validada', en: 'Bicep · template built and linted' },
  } satisfies Record<string, T>;
  return svg(`<rect class="pa-zone" x="14" y="16" width="226" height="172" rx="14"/>${text(28, 35, 'VNet 10.10.0.0/16', 'class="pa-s pa-l"')}
    <rect class="pa-zone" x="26" y="44" width="202" height="86" rx="10"/>${text(38, 61, 'snet-app · NSG', 'class="pa-s pa-l"')}
    ${flow('M210 88H246V47H256')}${flow('M210 100H246V163H256')}
    ${node(44, 70, 166, 48, 'VM Ubuntu 24.04', t.ssh[lang], 'pa-hot')}
    ${node(26, 138, 202, 40, 'snet-mgmt · NSG', t.deny[lang])}
    ${node(256, 24, 130, 46, 'Azure Monitor', t.alert[lang])}${node(256, 82, 130, 46, 'Storage', 'TLS 1.2 · Entra ID')}${node(256, 140, 130, 46, 'Azure Backup', t.backup[lang])}
    ${text(200, 209, t.state[lang], 'class="pa-s"')}`);
}

function gemini(lang: Lang): string {
  const t = {
    nokey: { es: 'sin clave', en: 'no key' },
    val: { es: 'valida la entrada', en: 'validates input' },
    key: { es: 'La clave vive aquí, nunca en el navegador', en: 'The key lives here, never in the browser' },
    browser: { es: 'Navegador', en: 'Browser' },
  } satisfies Record<string, T>;
  return svg(`${flow('M112 84H144')}${flow('M256 84H288')}
    ${node(16, 56, 96, 56, t.browser[lang], t.nokey[lang])}${node(144, 48, 112, 72, 'Functions', t.val[lang], 'pa-hot')}${node(288, 56, 96, 56, 'Gemini API')}
    <path class="pa-line" d="M200 120V142"/>${text(200, 158, t.key[lang], 'class="pa-s"')}
    ${['FarmaSearch', 'Luz Fácil', 'Blog'].map((n, i) => `<g class="pa-pill"><rect x="${56 + i * 100}" y="176" width="88" height="24" rx="12"/>${text(100 + i * 100, 192, n, 'class="pa-s"')}</g>`).join('')}`);
}

function skills(lang: Lang): string {
  const c: T = { es: 'revisa cada dependencia antes de instalarla', en: 'checks every dependency before installing it' };
  return svg(`<rect class="pa-term" x="20" y="22" width="360" height="176" rx="12"/><g class="pa-dots"><circle cx="38" cy="40" r="4"/><circle cx="52" cy="40" r="4"/><circle cx="66" cy="40" r="4"/></g>
    <g ${MONO} class="pa-code pa-big">${text(38, 72, 'skills/')}${text(38, 92, '└─ supply-chain-security/', 'class="pa-key"')}${text(38, 112, '   └─ SKILL.md', 'xml:space="preserve"')}
    ${text(38, 144, `# ${c[lang]}`, 'class="pa-dim"')}${text(38, 166, 'npm · pnpm · uv · pip · cargo')}</g><rect class="pa-cur" x="38" y="176" width="8" height="12"/>`);
}

const DIAGRAMS: Record<string, (lang: Lang) => string> = {
  'tradingview-mcp': mcp,
  'azure-lab-az104': azure,
  'gemini-apps': gemini,
  'agent-skills': skills,
};

export function projectArt(p: Project, lang: Lang): string {
  if (p.id === 'algarrobo') {
    const alt: T = { es: 'Captura de la portada de algarroboadultdaycare.com', en: 'Screenshot of the algarroboadultdaycare.com home page' };
    return `<img src="/projects/algarrobo.webp" width="800" height="440" loading="lazy" decoding="async" alt="${esc(alt[lang])}">`;
  }
  // El diagrama es decorativo para lectores de pantalla: la descripción de la tarjeta cuenta lo mismo.
  return `<div class="pa" aria-hidden="true">${DIAGRAMS[p.id]?.(lang) ?? ''}</div>`;
}

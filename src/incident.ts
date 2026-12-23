// «Simular una incidencia»: 20 s en los que la sala cuenta cómo se resuelve una caída.
// Es un ejemplo didáctico, rotulado como simulación: no describe un caso real del CV.
// El estado vive en data-inc del SVG (alert → diag → fix → ok) y el CSS hace el resto.
import type { Lang } from './types.ts';
import { UI } from './i18n.ts';

const STEP_MS = [4500, 5000, 4500, 6500];
let timer = 0;
let stopCurrent: (() => void) | null = null;

/** Detiene la simulación (si la hay) y devuelve la sala a su estado normal. */
export function stopIncident(): void {
  stopCurrent?.();
}

export function initIncident(lang: Lang): void {
  stopIncident();
  const svg = document.querySelector<SVGSVGElement>('.scene-svg');
  const btn = document.querySelector<HTMLButtonElement>('[data-incident]');
  const hud = document.querySelector<HTMLElement>('.inc-hud');
  const live = document.querySelector<HTMLElement>('.inc-live');
  if (!svg || !btn || !hud || !live) return;
  const t = UI[lang].incident;
  const label = btn.querySelector<HTMLElement>('.inc-label')!;
  const termLines = [...svg.querySelectorAll<SVGTextElement>('.ti-line')];

  const show = (i: number) => {
    const s = t.steps[i];
    svg.dataset.inc = s.id;
    hud.dataset.inc = s.id;
    hud.querySelector('.inc-title')!.textContent = s.title;
    hud.querySelector('.inc-text')!.textContent = s.text;
    hud.querySelector('.inc-cmd')!.textContent = s.cmd;
    hud.querySelectorAll('.inc-steps i').forEach((d, k) => d.classList.toggle('is-done', k <= i));
    termLines.forEach((l, k) => (l.textContent = s.term[k] ?? ''));
    live.textContent = `${t.tag}. ${s.title}. ${s.text}`;
    timer = window.setTimeout(() => (i + 1 < t.steps.length ? show(i + 1) : stop(true)), STEP_MS[i]);
  };

  const stop = (finished = false) => {
    window.clearTimeout(timer);
    stopCurrent = null;
    delete svg.dataset.inc;
    hud.classList.remove('is-on');
    btn.classList.remove('is-running');
    label.textContent = finished ? t.again : t.run;
    live.textContent = '';
  };

  btn.addEventListener('click', () => {
    if (stopCurrent) {
      stop();
      return;
    }
    stopCurrent = () => stop();
    hud.classList.add('is-on');
    btn.classList.add('is-running');
    label.textContent = t.stop;
    show(0);
  });
}

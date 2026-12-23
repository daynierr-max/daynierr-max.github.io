import './styles/index.css';
import type { Lang, SectionId } from './types.ts';
import { UI } from './i18n.ts';
import { renderShell } from './render/shell.ts';
import { renderPanel } from './render/panels.ts';
import { mountTerminal } from './terminal.ts';
import { initSceneFx } from './scene-fx.ts';
import { initIncident, stopIncident } from './incident.ts';

const LANG_KEY = 'cv-lang';
const THEME_KEY = 'cv-theme';
const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

let lang: Lang = 'es';
let lastTrigger: HTMLElement | null = null;

function storedLang(): Lang | null {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'es' || q === 'en') return q;
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === 'es' || v === 'en' ? v : null;
  } catch {
    return null;
  }
}

type Theme = 'light' | 'dark';
const currentTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

function syncThemeButton(): void {
  const btn = document.querySelector<HTMLElement>('#theme-toggle');
  if (!btn) return;
  btn.setAttribute('aria-label', (currentTheme() === 'dark' ? btn.dataset.labelLight : btn.dataset.labelDark) ?? '');
}

function setTheme(t: Theme, persist: boolean): void {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#000000' : '#f5f5f7');
  syncThemeButton();
  if (!persist) return;
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* sin almacenamiento: el tema no se recuerda */
  }
}

function storedTheme(): Theme | null {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

function isRecruiter(): boolean {
  return location.hash === '#cv';
}

function syncRecruiter(focus = false): void {
  const on = isRecruiter();
  if (on) stopIncident();
  $('#scene-view').hidden = on;
  $('#recruiter-view').hidden = !on;
  const btn = $('#recruiter-toggle');
  btn.setAttribute('aria-pressed', String(on));
  btn.textContent = on ? UI[lang].exploreMode : UI[lang].recruiterMode;
  document.body.classList.toggle('mode-recruiter', on);
  if (focus && on) $('#r-title').focus();
}

function setLang(next: Lang, keepFocus = false): void {
  lang = next;
  const ui = UI[lang];
  document.documentElement.lang = lang;
  document.title = ui.htmlTitle;
  document.querySelector('meta[name="description"]')?.setAttribute('content', ui.metaDescription);
  const panel = document.querySelector<HTMLDialogElement>('#panel');
  if (panel?.open) panel.close();
  $('#app').innerHTML = renderShell(lang);
  initSceneFx();
  initIncident(lang);
  watchCtas();
  fillBundleSize();
  syncRecruiter();
  syncThemeButton();
  hideHint(0);
  if (keepFocus) $('#lang-toggle').focus();
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* almacenamiento no disponible: el idioma no se recuerda */
  }
}

// En pantallas táctiles la pista dice «Toca» en vez de «Haz clic».
function syncHintText(): void {
  const hint = document.querySelector('#hint');
  if (hint && matchMedia('(hover: none)').matches) hint.textContent = UI[lang].hintTouch;
}

function hideHint(delay: number): void {
  window.setTimeout(() => document.querySelector('#hint')?.classList.add('is-hidden'), delay);
}

// «Descargar CV» de la barra solo aparece cuando no se ve ningún «Obtener CV» (un PDF por vista).
let ctaObserver: IntersectionObserver | null = null;
function watchCtas(): void {
  ctaObserver?.disconnect();
  const visible = new Set<Element>();
  const ctas = document.querySelectorAll('[data-cta]');
  if (!('IntersectionObserver' in window) || !ctas.length) {
    document.body.classList.add('cta-out');
    return;
  }
  ctaObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
      document.body.classList.toggle('cta-out', visible.size === 0);
    },
    { rootMargin: '-56px 0px 0px 0px' },
  );
  ctas.forEach((c) => ctaObserver!.observe(c));
}

// Tamaño real de la web: lo calcula el build y lo deja en <meta name="x-bundle-size">.
function fillBundleSize(): void {
  const size = document.querySelector('meta[name="x-bundle-size"]')?.getAttribute('content') ?? '—';
  document.querySelectorAll('[data-bundle-size]').forEach((el) => (el.textContent = size));
}

function enterReading(): void {
  history.pushState(null, '', '#cv');
  syncRecruiter(true);
}

// Hojas con transición de «tarjeta que se expande» (View Transitions API) desde el icono pulsado.
type VTDocument = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
const canViewTransition = () =>
  typeof (document as VTDocument).startViewTransition === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const vtOrigin = (el: HTMLElement | null) => el?.querySelector<HTMLElement>('.app-icon, .hs-chip') ?? el;

// Fin de la última transición de hoja: el zoom de vuelta espera a que la hoja regrese a su objeto.
let vtDone: Promise<unknown> = Promise.resolve();

function withTransition(from: HTMLElement | null, to: HTMLElement | null, update: () => void): void {
  if (!canViewTransition()) {
    update();
    return;
  }
  if (from) from.style.viewTransitionName = 'sheet';
  const t = (document as VTDocument).startViewTransition!(() => {
    if (from) from.style.viewTransitionName = '';
    update();
    if (to) to.style.viewTransitionName = 'sheet';
  });
  vtDone = t.finished.catch(() => undefined);
  t.finished.finally(() => {
    if (to) to.style.viewTransitionName = '';
  });
}

// ── Zoom de cámara hacia el objeto pulsado en la sala ──
const ZOOM = 1.5;
const ZOOM_MS = 500; // igual que la transición de .stage en scene.css
let zoomTimer = 0;

/** Acerca la sala al hotspot. Devuelve los ms que hay que esperar antes de abrir la hoja (0 = sin zoom). */
function zoomTo(hotspot: HTMLElement): number {
  const stage = hotspot.closest<HTMLElement>('.stage');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  // Medidas sin transformar (offset*), para que una inclinación o un zoom previo no las falseen.
  const w = stage.offsetWidth;
  const h = stage.offsetHeight;
  const cx = hotspot.offsetLeft + hotspot.offsetWidth / 2;
  const cy = hotspot.offsetTop + hotspot.offsetHeight / 2;
  const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
  // Centra el objeto sin dejar ver el vacío fuera de la sala.
  stage.style.setProperty('--zx', `${clamp(w / 2 - ZOOM * cx, w - ZOOM * w).toFixed(1)}px`);
  stage.style.setProperty('--zy', `${clamp(h / 2 - ZOOM * cy, h - ZOOM * h).toFixed(1)}px`);
  stage.style.setProperty('--zs', String(ZOOM));
  stage.classList.add('is-zoomed');
  return ZOOM_MS;
}

function zoomOut(): void {
  // Si mientras se cerraba ya se ha pulsado otro objeto (o hay otra hoja abierta), la cámara se queda.
  if (zoomTimer || $<HTMLDialogElement>('#panel').open) return;
  document.querySelector('.stage.is-zoomed')?.classList.remove('is-zoomed');
}

function openPanel(id: SectionId, trigger: HTMLElement): void {
  stopIncident();
  const dialog = $<HTMLDialogElement>('#panel');
  const { kicker, title, body } = renderPanel(id, lang);
  $('#panel-kicker').textContent = kicker;
  $('#panel-title').textContent = title;
  $('#panel-body').innerHTML = body;
  dialog.dataset.section = id;
  lastTrigger = trigger;
  if (id === 'terminal') {
    // Apertura inmediata y montaje síncrono: nada de lo que se teclee al abrir se pierde.
    dialog.showModal();
    mountTerminal($('[data-terminal]'), lang, closePanel);
    return;
  }
  withTransition(vtOrigin(trigger), dialog, () => {
    dialog.classList.toggle('vt', canViewTransition());
    dialog.showModal();
    $('#panel-body').scrollTop = 0;
    $<HTMLButtonElement>('.panel-close').focus();
  });
}

function closePanel(): void {
  const dialog = $<HTMLDialogElement>('#panel');
  if (!dialog.open) return;
  const origin = dialog.dataset.section === 'terminal' ? null : vtOrigin(lastTrigger);
  if (!origin) {
    dialog.close();
    return;
  }
  withTransition(dialog, origin, () => {
    dialog.close();
    dialog.classList.remove('vt');
  });
}

function activate(id: string | undefined, on: boolean): void {
  if (!id) return;
  document.querySelector(`#obj-${id}`)?.classList.toggle('is-active', on);
}

function bind(): void {
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const opener = t.closest<HTMLElement>('[data-open]');
    if (opener) {
      const id = opener.dataset.open as SectionId;
      activate(id, true);
      // Objetos de la sala: primero la cámara se acerca y luego se abre la hoja desde el objeto.
      // La terminal se abre al instante (no se pierde lo que se teclee) y el zoom va por detrás.
      const wait = opener.classList.contains('hotspot') && !zoomTimer ? zoomTo(opener) : 0;
      if (wait && id !== 'terminal') {
        zoomTimer = window.setTimeout(() => {
          zoomTimer = 0;
          openPanel(id, opener);
        }, wait);
      } else if (!zoomTimer) openPanel(id, opener);
      return;
    }
    if (t.closest('[data-read]')) {
      enterReading();
      return;
    }
    const more = t.closest<HTMLElement>('[data-more]');
    if (more) {
      const text = document.getElementById(more.getAttribute('aria-controls') ?? '');
      const open = more.getAttribute('aria-expanded') !== 'true';
      text?.classList.toggle('is-open', open);
      more.setAttribute('aria-expanded', String(open));
      more.textContent = (open ? more.dataset.lessLabel : more.dataset.moreLabel) ?? '';
      return;
    }
    const nav = t.closest<HTMLElement>('[data-carousel]');
    if (nav) {
      const track = document.getElementById('carousel');
      const card = track?.querySelector('li');
      if (track && card) {
        const step = card.getBoundingClientRect().width + 20;
        const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.scrollBy({ left: Number(nav.dataset.carousel) * step, behavior: smooth ? 'smooth' : 'auto' });
      }
      return;
    }
    if (t.closest('#recruiter-toggle')) {
      if (isRecruiter()) history.pushState(null, '', location.pathname + location.search);
      else history.pushState(null, '', '#cv');
      syncRecruiter(true);
      return;
    }
    if (t.closest('#theme-toggle')) {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
      return;
    }
    if (t.closest('#lang-toggle')) {
      setLang(lang === 'es' ? 'en' : 'es', true);
      return;
    }
    if (t.closest('[data-close]')) {
      closePanel();
      return;
    }
    // Clic en el fondo (fuera del contenido) cierra el panel.
    if (t.id === 'panel') closePanel();
  });

  for (const ev of ['pointerover', 'focusin'] as const) {
    document.addEventListener(ev, (e) => activate((e.target as HTMLElement).closest<HTMLElement>('.hotspot')?.dataset.open, true));
  }
  for (const ev of ['pointerout', 'focusout'] as const) {
    document.addEventListener(ev, (e) => {
      const hs = (e.target as HTMLElement).closest<HTMLElement>('.hotspot');
      if (hs && !$<HTMLDialogElement>('#panel').open) activate(hs.dataset.open, false);
    });
  }

  document.addEventListener(
    'close',
    (e) => {
      if ((e.target as HTMLElement).id !== 'panel') return;
      const dialog = e.target as HTMLDialogElement;
      activate(dialog.dataset.section, false);
      lastTrigger?.focus();
      // La cámara se aleja cuando la hoja ya ha vuelto a su objeto.
      void vtDone.then(zoomOut);
    },
    true,
  );

  window.addEventListener('popstate', () => syncRecruiter());

  // Esc: cierra con la misma transición de vuelta. El diálogo modal ya atrapa el foco.
  document.addEventListener(
    'cancel',
    (e) => {
      if ((e.target as HTMLElement).id !== 'panel' || !e.cancelable) return;
      e.preventDefault();
      closePanel();
    },
    true,
  );

  // Sin elección guardada, el tema sigue al sistema en vivo.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!storedTheme()) setTheme(e.matches ? 'dark' : 'light', false);
  });

  // La terminal nunca envía el formulario (aunque se pulse Enter antes de montarse).
  document.addEventListener('submit', (e) => {
    if ((e.target as HTMLElement).closest('.term-line')) e.preventDefault();
  });

  // Atajo oculto: la tecla ` (o ~) abre la terminal desde cualquier punto.
  document.addEventListener('keydown', (e) => {
    if (e.key !== '`' && e.key !== '~') return;
    if ((e.target as HTMLElement).closest('input, textarea') || $<HTMLDialogElement>('#panel').open) return;
    e.preventDefault();
    const trigger = document.querySelector<HTMLElement>('[data-open="terminal"]:not([hidden])') ?? document.body;
    openPanel('terminal', document.activeElement instanceof HTMLElement ? document.activeElement : trigger);
  });
}

function init(): void {
  bind();
  const initial = storedLang();
  if (initial && initial !== 'es') setLang(initial);
  else {
    lang = 'es';
    initSceneFx();
    initIncident(lang);
  }
  syncRecruiter();
  watchCtas();
  fillBundleSize();
  setTheme(storedTheme() ?? currentTheme(), false);
  syncHintText();
  hideHint(3000);
}

init();

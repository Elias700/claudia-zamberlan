import { DestroyRef, Injectable, NgZone, PLATFORM_ID, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import type { gsap as GsapType } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextType } from 'gsap/SplitText';
import type LenisType from 'lenis';
import { EASES, EaseName, MEDIA, MOTION, ease } from './motion';

/** Bibliotecas de animação carregadas sob demanda (só no browser). */
export interface AnimKit {
  readonly gsap: typeof GsapType;
  readonly ScrollTrigger: typeof ScrollTriggerType;
  readonly SplitText: typeof SplitTextType;
  /** prefers-reduced-motion: reduce no momento do carregamento. */
  readonly reduced: boolean;
}

/**
 * Inicializa GSAP + ScrollTrigger + SplitText + CustomEase + Lenis (mesmas libs do clone),
 * registra os easings do clone, cuida de refresh e expõe utilitários.
 *
 * SSR: nada aqui toca window/document/gsap no servidor. As libs são importadas dinamicamente
 * (chunk separado, fora do bundle inicial) e só depois do primeiro render no browser.
 */
@Injectable({ providedIn: 'root' })
export class ScrollAnimationService {
  private readonly zone = inject(NgZone);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private kitPromise: Promise<AnimKit> | null = null;
  private lenis: LenisType | null = null;
  private lenisTicker: ((time: number) => void) | null = null;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;
  private teardown: (() => void)[] = [];

  /** Atualizado em tempo real (o usuário pode mudar a preferência do sistema). */
  readonly reducedMotion = signal(false);
  readonly ready = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.destroy());
  }

  get browser(): boolean {
    return this.isBrowser;
  }

  /**
   * Atraso (s) para as animações de entrada do hero: o tempo que falta para a cortina do intro
   * subir (≈ 0,85s desde o primeiro paint). 0 quando o intro não aparece.
   */
  introDelay(): number {
    if (!this.isBrowser) return 0;
    const root = this.document.documentElement;
    if (root.classList.contains('no-intro') || this.matches(MEDIA.reducedMotion)) return 0;
    const elapsed = performance.now() / 1000;
    return Math.max(0, 0.85 - elapsed);
  }

  matches(query: string): boolean {
    return this.isBrowser && (this.document.defaultView?.matchMedia(query).matches ?? false);
  }

  /** Carrega e configura as libs uma única vez. Rejeita no servidor. */
  kit(): Promise<AnimKit> {
    if (!this.isBrowser) return Promise.reject(new Error('ScrollAnimationService: browser only'));
    this.kitPromise ??= this.zone.runOutsideAngular(() => this.load());
    return this.kitPromise;
  }

  private async load(): Promise<AnimKit> {
    const [{ gsap }, { ScrollTrigger }, { SplitText }, { CustomEase }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
      import('gsap/CustomEase'),
    ]);
    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
    (Object.keys(EASES) as EaseName[]).forEach((name) => CustomEase.create(ease(name), EASES[name]));
    gsap.defaults({ ease: ease('out'), duration: MOTION.durL });
    ScrollTrigger.config({ ignoreMobileResize: true });

    const win = this.document.defaultView!;
    const reducedQuery = win.matchMedia(MEDIA.reducedMotion);
    this.reducedMotion.set(reducedQuery.matches);
    const onReducedChange = (e: MediaQueryListEvent) => {
      this.reducedMotion.set(e.matches);
      // Mudança de preferência em tempo real: liga/desliga o smooth scroll e recalcula.
      if (e.matches) this.stopSmoothScroll();
      else void this.startSmoothScroll();
      this.refresh();
    };
    reducedQuery.addEventListener('change', onReducedChange);
    this.teardown.push(() => reducedQuery.removeEventListener('change', onReducedChange));

    this.watchRefreshTriggers(win, ScrollTrigger);
    this.document.documentElement.classList.add('anim-booted');
    this.ready.set(true);

    const kit: AnimKit = { gsap, ScrollTrigger, SplitText, reduced: reducedQuery.matches };
    if (!kit.reduced) await this.startSmoothScroll(kit);
    return kit;
  }

  // ── Smooth scroll (Lenis, mesmos parâmetros do clone) ──────────────────────
  private async startSmoothScroll(kitArg?: AnimKit): Promise<void> {
    if (this.lenis || !this.isBrowser) return;
    const kit = kitArg ?? (await this.kit());
    const { default: Lenis } = await import('lenis');
    this.zone.runOutsideAngular(() => {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 2,
        anchors: false, // âncoras são tratadas em scrollTo() (offset do header + foco)
      });
      lenis.on('scroll', kit.ScrollTrigger.update);
      this.lenisTicker = (time: number) => lenis.raf(time * 1000);
      kit.gsap.ticker.add(this.lenisTicker);
      kit.gsap.ticker.lagSmoothing(0);
      this.lenis = lenis;
    });
  }

  private stopSmoothScroll(): void {
    if (!this.lenis) return;
    if (this.lenisTicker) void this.kitPromise?.then((k) => k.gsap.ticker.remove(this.lenisTicker!));
    this.lenis.destroy();
    this.lenis = null;
    this.lenisTicker = null;
  }

  /** Trava/destrava o scroll (menu mobile, modais). */
  lockScroll(locked: boolean): void {
    if (!this.isBrowser) return;
    const root = this.document.documentElement;
    if (locked) {
      this.lenis?.stop();
      root.style.overflow = 'hidden';
    } else {
      root.style.overflow = '';
      this.lenis?.start();
    }
  }

  /**
   * Rola até uma seção compensando o header fixo e move o foco para ela (AGENTS.md §4).
   */
  scrollTo(target: string | HTMLElement, opts: { offset?: number; focus?: boolean } = {}): void {
    if (!this.isBrowser) return;
    const el =
      typeof target === 'string'
        ? this.document.getElementById(target.replace(/^#/, ''))
        : target;
    if (!el) return;
    const scrollPadding =
      parseFloat(getComputedStyle(this.document.documentElement).getPropertyValue('scroll-padding-top')) || 0;
    const headerH = opts.offset ?? scrollPadding;
    const focus = () => {
      if (opts.focus === false) return;
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    };
    const instant = this.reducedMotion() || !this.lenis;
    if (this.lenis && !instant) {
      // O Lenis (≥ 1.3) já desconta o scroll-padding-top do <html> ao rolar até um elemento;
      // aqui só entra a diferença, senão a altura do header era descontada duas vezes.
      this.lenis.scrollTo(el, { offset: -(headerH - scrollPadding), duration: 1.2, onComplete: focus });
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top, behavior: this.reducedMotion() ? 'auto' : 'smooth' });
      focus();
    }
    if (typeof target === 'string' && history.replaceState) {
      history.replaceState(null, '', `#${el.id}`);
    }
  }

  /** ScrollTrigger.refresh() com debounce (imagens, vídeos, fontes, resize, acordeões). */
  refresh(delay = 120): void {
    if (!this.kitPromise) return;
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => {
      void this.kitPromise?.then(({ ScrollTrigger }) => ScrollTrigger.refresh());
    }, delay);
  }

  private watchRefreshTriggers(win: Window, ScrollTrigger: typeof ScrollTriggerType): void {
    // Fontes: as larguras dos splits e alturas mudam quando a fonte troca.
    void this.document.fonts?.ready.then(() => this.refresh(0));
    const onLoad = () => this.refresh(0);
    if (this.document.readyState !== 'complete') win.addEventListener('load', onLoad, { once: true });

    // Imagens e vídeos que carregam depois (lazy).
    const onMediaLoad = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'IMG' || t.tagName === 'VIDEO')) this.refresh();
    };
    this.document.addEventListener('load', onMediaLoad, true);
    this.document.addEventListener('loadedmetadata', onMediaLoad, true);

    // Resize com debounce (clone: 40ms; aqui 150ms para celulares).
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let lastWidth = win.innerWidth;
    const onResize = () => {
      if (win.innerWidth === lastWidth) return; // ignora barra de endereço no mobile
      lastWidth = win.innerWidth;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    win.addEventListener('resize', onResize, { passive: true });

    this.teardown.push(() => {
      win.removeEventListener('load', onLoad);
      win.removeEventListener('resize', onResize);
      this.document.removeEventListener('load', onMediaLoad, true);
      this.document.removeEventListener('loadedmetadata', onMediaLoad, true);
      if (resizeTimer) clearTimeout(resizeTimer);
    });
  }

  private destroy(): void {
    this.stopSmoothScroll();
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.teardown.forEach((fn) => fn());
    this.teardown = [];
  }
}

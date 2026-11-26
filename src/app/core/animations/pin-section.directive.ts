import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { AnimKit } from './scroll-animation.service';
import { MEDIA } from './motion';

export interface PinScrubBuilder {
  /** Monta a animação no timeline com scrub (progresso 0 → 1 = do topo ao fim da área). */
  build(tl: gsap.core.Timeline, kit: AnimKit): void;
  /** Sem pin (mobile < pinMinWidth ou reduced-motion): reveals simples ou estado final. */
  fallback?(kit: AnimKit, reduced: boolean): void;
}

/**
 * Seção fixa com scrub (clone: .hero-scroll-area / .amen-scroll-area — A9, A16).
 * Mesma técnica do clone: área alta + filho `.pin-sticky` com position: sticky, e um timeline
 * com ScrollTrigger { start: 'top top', end: 'bottom bottom', scrub }.
 *
 * Diretivas filhas (ex.: appLinkMerge) registram builders no construtor via `register()`.
 * Sem JS / no SSR a seção fica em fluxo normal (sem altura extra).
 */
@Directive({
  selector: '[appPinSection]',
  host: { class: 'pin-area' },
  exportAs: 'appPinSection',
})
export class PinSectionDirective {
  /** Altura da área em múltiplos da viewport (2.5 = 250svh). */
  readonly pinLength = input<number>(2.5);
  readonly pinMinWidth = input<number>(768);
  readonly pinScrub = input<number | boolean>(0.6);

  private readonly builders: PinScrubBuilder[] = [];

  register(builder: PinScrubBuilder): void {
    this.builders.push(builder);
  }

  constructor() {
    animateHost(({ kit, host }) => {
      const mm = kit.gsap.matchMedia();
      const active = `${MEDIA.motionOk} and (min-width: ${this.pinMinWidth()}px)`;
      const inactive = `${MEDIA.reducedMotion}, (max-width: ${this.pinMinWidth() - 0.02}px)`;

      mm.add(active, () => {
        host.classList.add('is-pinned');
        host.style.setProperty('--pin-length', String(this.pinLength()));
        const tl = kit.gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: host,
            start: 'top top',
            end: 'bottom bottom',
            scrub: this.pinScrub(),
            invalidateOnRefresh: true,
          },
        });
        this.builders.forEach((b) => b.build(tl, kit));
        kit.ScrollTrigger.refresh();
        return () => {
          host.classList.remove('is-pinned');
          host.style.removeProperty('--pin-length');
        };
      });

      mm.add(inactive, () => {
        const reduced = window.matchMedia(MEDIA.reducedMotion).matches;
        this.builders.forEach((b) => b.fallback?.(kit, reduced));
      });

      return () => mm.revert();
    });
  }
}

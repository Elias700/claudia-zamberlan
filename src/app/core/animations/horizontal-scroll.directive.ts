import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MEDIA, MOTION, ease } from './motion';

/**
 * Scroll horizontal em pin (clone: .loc-scroll-area — A12, A13, A14).
 *
 * Estrutura esperada:
 *   <section appHorizontalScroll class="pin-area">
 *     <div class="pin-sticky">
 *       <div data-h-track> …painéis… </div>
 *       <span data-h-progress></span>        ← linha que "conecta" os painéis (scaleX 0 → 1)
 *     </div>
 *   </section>
 *
 * - Altura da área = distância horizontal + 1 viewport (como no clone).
 * - `[data-h-reveal]` dentro do track faz reveal com containerAnimation ao entrar pela direita.
 * - `[data-h-drift]` (ex.: título) se desloca em contra-movimento.
 * Abaixo de 992px (ou com reduced-motion) nada é aplicado: o CSS empilha os painéis.
 */
@Directive({
  selector: '[appHorizontalScroll]',
  host: { class: 'pin-area' },
})
export class HorizontalScrollDirective {
  readonly hMinWidth = input<number>(MOTION.breakpointLg);

  constructor() {
    animateHost(({ kit, host }) => {
      const { gsap } = kit;
      const track = host.querySelector<HTMLElement>('[data-h-track]');
      if (!track) return;
      const mm = gsap.matchMedia();

      mm.add(`${MEDIA.motionOk} and (min-width: ${this.hMinWidth()}px)`, () => {
        host.classList.add('is-horizontal');
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: ease('horScroll'),
          scrollTrigger: {
            trigger: host,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              host.style.height = `${distance() + window.innerHeight}px`;
            },
          },
        });

        const progress = host.querySelector<HTMLElement>('[data-h-progress]');
        if (progress) {
          gsap.fromTo(
            progress,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: { trigger: host, start: 'top top', end: 'bottom bottom', scrub: 0.25 },
            },
          );
        }

        host.querySelectorAll<HTMLElement>('[data-h-drift]').forEach((el, i) => {
          const dir = i % 2 === 0 ? -1 : 1;
          gsap.fromTo(
            el,
            { xPercent: dir * 6 },
            {
              xPercent: -dir * 6,
              ease: 'none',
              scrollTrigger: { trigger: host, start: 'top top', end: 'bottom bottom', scrub: 0.25 },
            },
          );
        });

        host.querySelectorAll<HTMLElement>('[data-h-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: '2rem' },
            {
              opacity: 1,
              y: 0,
              duration: MOTION.durL,
              ease: ease('out'),
              scrollTrigger: { trigger: el, containerAnimation: tween, start: 'left 85%', once: true },
            },
          );
        });

        return () => {
          host.classList.remove('is-horizontal');
          host.style.height = '';
        };
      });

      // Sem horizontal (abaixo do breakpoint): os mesmos itens fazem reveal vertical.
      mm.add(`${MEDIA.motionOk} and (max-width: ${this.hMinWidth() - 0.02}px)`, () => {
        host.querySelectorAll<HTMLElement>('[data-h-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: '2.5rem' },
            {
              opacity: 1,
              y: 0,
              duration: MOTION.durL,
              ease: ease('out'),
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            },
          );
        });
      });

      return () => mm.revert();
    });
  }
}

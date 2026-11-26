import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MEDIA } from './motion';

/**
 * Parallax por scrub (clone: initAllParallax — A8).
 * - img: a imagem (host) se move yPercent −amount → +amount dentro do wrapper (pai com overflow hidden);
 *        o host recebe scale para não mostrar bordas.
 * - up / down: o bloco inteiro desliza contra o scroll (ctn-up / ctn-down).
 * Desligado com prefers-reduced-motion e, se `parallaxMobile` = false, abaixo de 768px.
 */
@Directive({ selector: '[appParallax]' })
export class ParallaxDirective {
  readonly appParallax = input<'img' | 'up' | 'down' | ''>('img');
  readonly parallaxAmount = input<number>(12);
  readonly parallaxMobile = input<boolean>(false);
  /** Para elementos já visíveis no carregamento (hero): parte de 0 e usa start 'top top'. */
  readonly parallaxFromZero = input<boolean>(false);

  constructor() {
    animateHost(({ kit, host, service }) => {
      if (kit.reduced) return;
      if (!this.parallaxMobile() && service.matches(MEDIA.mobile)) return;
      const { gsap } = kit;
      const mode = this.appParallax() || 'img';
      const amount = this.parallaxAmount();

      if (mode === 'img') {
        const wrapper = host.parentElement ?? host;
        gsap.fromTo(
          host,
          { yPercent: -amount, scale: 1 + (amount * 2.2) / 100 },
          {
            yPercent: amount,
            ease: 'none',
            scrollTrigger: { trigger: wrapper, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
          },
        );
        return;
      }

      const dir = mode === 'up' ? -1 : 1;
      const fromZero = this.parallaxFromZero();
      gsap.fromTo(
        host,
        { yPercent: fromZero ? 0 : -dir * amount },
        {
          yPercent: dir * amount,
          ease: 'none',
          scrollTrigger: fromZero
            ? { trigger: host, start: 'top top', end: 'bottom top', scrub: 0.5 }
            : { trigger: host, start: 'top 125%', end: 'bottom -25%', scrub: 0.5 },
        },
      );
    });
  }
}

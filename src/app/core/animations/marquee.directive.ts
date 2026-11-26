import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';

/**
 * Marquee lento e contínuo (inspirado no logo do clone que acelera com o scroll — A22).
 * Estrutura: host (overflow hidden) > `[data-marquee-track]` com o conteúdo DUPLICADO
 * (a 2ª cópia com aria-hidden). O track anda xPercent 0 → −50 em loop.
 * - Pausa fora da viewport; acelera levemente com a velocidade do scroll.
 * - prefers-reduced-motion: parado.
 */
@Directive({ selector: '[appMarquee]' })
export class MarqueeDirective {
  /** Segundos por volta completa. */
  readonly appMarquee = input<number | ''>(40);
  readonly marqueeReverse = input<boolean>(false);

  constructor() {
    animateHost(({ kit, host }) => {
      if (kit.reduced) return;
      const { gsap, ScrollTrigger } = kit;
      const track = host.querySelector<HTMLElement>('[data-marquee-track]');
      if (!track) return;
      const duration = Number(this.appMarquee()) || 40;
      const reverse = this.marqueeReverse();

      const loop = gsap.fromTo(
        track,
        { xPercent: reverse ? -50 : 0 },
        { xPercent: reverse ? 0 : -50, duration, ease: 'none', repeat: -1, paused: true },
      );
      const speed = { v: 1 };
      let settle: gsap.core.Tween | null = null;

      ScrollTrigger.create({
        trigger: host,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        onUpdate: (self) => {
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 800, 3);
          gsap.to(speed, {
            v: boost,
            duration: 0.3,
            overwrite: true,
            onUpdate: () => {
              loop.timeScale(speed.v);
            },
          });
          settle?.kill();
          settle = gsap.to(speed, {
            v: 1,
            delay: 0.15,
            duration: 1,
            onUpdate: () => {
              loop.timeScale(speed.v);
            },
          });
        },
      });
    });
  }
}

import { Directive, input } from '@angular/core';
import { animateHost, queryAll } from './animate-host';
import { MOTION, ease } from './motion';

export type RevealMode = 'ctn' | 'line' | 'fade' | 'scale';

/**
 * Reveal de blocos no scroll (clone: animateCtn / animateLine — A5/A6).
 * - ctn:   opacity 0 + y → 0 (stagger)
 * - line:  clip-path inset(0 0 100% 0) → inset(0) (linha "desenhada" de cima para baixo)
 * - fade:  só opacity
 * - scale: opacity 0 + scale .92 → 1
 * Com prefers-reduced-motion o conteúdo fica estático e visível.
 */
@Directive({
  selector: '[appReveal]',
  host: { 'data-anim': 'reveal' },
})
export class RevealDirective {
  readonly appReveal = input<RevealMode | ''>('ctn');
  /** Seletor dos filhos a animar em sequência (ex.: '[data-reveal-item]'). Vazio = o próprio host. */
  readonly revealChildren = input<string | null>(null);
  readonly revealDelay = input<number>(0);
  readonly revealStagger = input<number>(MOTION.stagger);
  readonly revealStart = input<string>('top 88%');
  /** Soma o tempo restante do intro (hero). */
  readonly afterIntro = input<boolean>(false);

  constructor() {
    animateHost(({ kit, host, service }) => {
      if (kit.reduced) return;
      const { gsap, ScrollTrigger } = kit;
      const mode = this.appReveal() || 'ctn';
      const targets = queryAll(host, this.revealChildren());
      const mobile = service.matches('(max-width: 991.98px)');

      const from: gsap.TweenVars =
        mode === 'line'
          ? { clipPath: 'inset(0% 0% 100% 0%)' }
          : mode === 'fade'
            ? { opacity: 0 }
            : mode === 'scale'
              ? { opacity: 0, scale: 0.92 }
              : { opacity: 0, y: mobile ? '2.5rem' : '3.333rem' };
      const to: gsap.TweenVars =
        mode === 'line'
          ? { clipPath: 'inset(0% 0% 0% 0%)' }
          : mode === 'fade'
            ? { opacity: 1 }
            : mode === 'scale'
              ? { opacity: 1, scale: 1 }
              : { opacity: 1, y: 0 };

      gsap.set(targets, from);
      ScrollTrigger.create({
        trigger: host,
        start: this.revealStart(),
        once: true,
        onEnter: () =>
          gsap.to(targets, {
            ...to,
            duration: MOTION.durL,
            delay: this.revealDelay() + (this.afterIntro() ? service.introDelay() : 0),
            stagger: this.revealStagger(),
            ease: ease('out'),
            overwrite: true,
            clearProps: mode === 'line' ? 'clipPath' : 'transform',
          }),
      });
    });
  }
}

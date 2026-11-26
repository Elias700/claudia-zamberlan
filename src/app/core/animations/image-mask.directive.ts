import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MOTION, ease } from './motion';

/**
 * Máscara de imagem (clone: animateSlide — A7): o host é revelado por um clip-path diagonal
 * e a mídia interna (primeiro filho) desacelera de scale 1.5 / xPercent 25 → 1 / 0.
 *
 * Atenção ao LCP: na imagem do hero use `maskTrigger="load"` e evite atrasos longos.
 */
@Directive({
  selector: '[appImageMask]',
  host: { 'data-anim': 'reveal' },
})
export class ImageMaskDirective {
  readonly appImageMask = input<'diagonal' | 'up' | ''>('diagonal');
  readonly maskTrigger = input<'scroll' | 'load'>('scroll');
  readonly maskDelay = input<number>(0);
  readonly maskStart = input<string>('top 85%');

  constructor() {
    animateHost(({ kit, host }) => {
      if (kit.reduced) return;
      const { gsap, ScrollTrigger } = kit;
      const inner = host.firstElementChild as HTMLElement | null;
      const diagonal = (this.appImageMask() || 'diagonal') === 'diagonal';
      const duration = MOTION.durL * 1.2;

      const tl = gsap.timeline({ paused: true, delay: this.maskDelay() });
      tl.fromTo(
        host,
        {
          clipPath: diagonal
            ? 'polygon(100% 0%, 100% 0%, 101% 100%, 125% 100%)'
            : 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)',
        },
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          duration,
          ease: ease('inOut'),
          clearProps: 'clipPath',
        },
      );
      if (inner) {
        tl.fromTo(
          inner,
          { scale: 1.5, xPercent: diagonal ? 25 : 0 },
          { scale: 1, xPercent: 0, duration, ease: ease('inOut'), clearProps: 'transform' },
          0,
        );
      }

      if (this.maskTrigger() === 'load') {
        tl.play();
      } else {
        ScrollTrigger.create({ trigger: host, start: this.maskStart(), once: true, onEnter: () => tl.play() });
      }
    });
  }
}

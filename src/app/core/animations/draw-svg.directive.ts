import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MOTION, ease } from './motion';

const DRAWABLE = 'path, line, polyline, polygon, circle, ellipse, rect';

/**
 * Desenho de traço SVG (os "elos" e linhas que conectam blocos) via stroke-dashoffset.
 * Equivalente livre do DrawSVG, sem plugin extra. Alvos: `[data-draw]` ou todas as formas do host.
 * - scrub: o traço acompanha o scroll entre drawStart e drawEnd
 * - once:  desenha uma vez ao entrar na viewport
 * prefers-reduced-motion: o traço aparece completo.
 */
@Directive({ selector: '[appDrawSvg]' })
export class DrawSvgDirective {
  readonly appDrawSvg = input<'scrub' | 'once' | ''>('scrub');
  readonly drawStart = input<string>('top 80%');
  readonly drawEnd = input<string>('bottom 50%');
  readonly drawStagger = input<number>(0.15);

  constructor() {
    animateHost(({ kit, host }) => {
      if (kit.reduced) return;
      const { gsap, ScrollTrigger } = kit;
      const shapes = Array.from(host.querySelectorAll<SVGGeometryElement>('[data-draw]'));
      const targets = shapes.length ? shapes : Array.from(host.querySelectorAll<SVGGeometryElement>(DRAWABLE));
      if (!targets.length) return;

      targets.forEach((el) => {
        const len = typeof el.getTotalLength === 'function' ? el.getTotalLength() : 0;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      if ((this.appDrawSvg() || 'scrub') === 'scrub') {
        gsap.to(targets, {
          strokeDashoffset: 0,
          ease: 'none',
          stagger: this.drawStagger(),
          scrollTrigger: { trigger: host, start: this.drawStart(), end: this.drawEnd(), scrub: 0.5 },
        });
        return;
      }

      ScrollTrigger.create({
        trigger: host,
        start: this.drawStart(),
        once: true,
        onEnter: () =>
          gsap.to(targets, {
            strokeDashoffset: 0,
            duration: MOTION.durL * 1.4,
            stagger: this.drawStagger(),
            ease: ease('write'),
          }),
      });
    });
  }
}

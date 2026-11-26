import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MEDIA, MOTION, ease } from './motion';

/**
 * Vídeo revelado por máscara (clone: footer em janela A18 + animateSlide A7).
 * - scrub: a "janela" se abre com o scroll: inset(14% 22% round) → inset(0), vídeo de scale 1.25 → 1
 * - once:  revela de baixo para cima uma única vez ao entrar na viewport
 * O play/pause do vídeo é responsabilidade do SmartVideoComponent.
 */
@Directive({
  selector: '[appVideoMask]',
  host: { 'data-anim': 'reveal' },
})
export class VideoMaskDirective {
  readonly appVideoMask = input<'scrub' | 'once' | ''>('scrub');
  readonly videoMaskStart = input<string>('top 90%');
  readonly videoMaskEnd = input<string>('center center');

  constructor() {
    animateHost(({ kit, host, service }) => {
      if (kit.reduced) return;
      const { gsap, ScrollTrigger } = kit;
      const media = host.querySelector<HTMLElement>('video, img, picture');
      const mode = this.appVideoMask() || 'scrub';

      if (mode === 'once') {
        const tl = gsap.timeline({ paused: true });
        tl.fromTo(
          host,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: MOTION.durL * 1.2, ease: ease('inOut'), clearProps: 'clipPath' },
        );
        if (media) tl.fromTo(media, { scale: 1.3 }, { scale: 1, duration: MOTION.durL * 1.2, ease: ease('inOut') }, 0);
        ScrollTrigger.create({ trigger: host, start: 'top 85%', once: true, onEnter: () => tl.play() });
        return;
      }

      const inset = service.matches(MEDIA.mobile) ? '6% 10%' : '14% 22%';
      const tl = gsap.timeline({
        scrollTrigger: { trigger: host, start: this.videoMaskStart(), end: this.videoMaskEnd(), scrub: 0.5 },
      });
      tl.fromTo(
        host,
        { clipPath: `inset(${inset} round 1rem)` },
        { clipPath: 'inset(0% 0% round 0rem)', ease: 'none' },
      );
      if (media) tl.fromTo(media, { scale: 1.25 }, { scale: 1, ease: 'none' }, 0);
    });
  }
}

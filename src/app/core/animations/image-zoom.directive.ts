import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MEDIA, ease } from './motion';

/**
 * Zoom por scrub (clone: .loc-w zoom-out A15 e hero "transition flow" A9).
 * Anima o alvo (seletor ou primeiro filho) de `zoomFrom` → `zoomTo` enquanto o host passa pela tela.
 * Desligado com prefers-reduced-motion; mais suave abaixo de 768px.
 */
@Directive({ selector: '[appImageZoom]' })
export class ImageZoomDirective {
  readonly appImageZoom = input<string | null>(null); // seletor do alvo; vazio = primeiro filho
  readonly zoomFrom = input<number>(1.15);
  readonly zoomTo = input<number>(1);
  readonly zoomOrigin = input<string>('50% 50%');
  readonly zoomStart = input<string>('top bottom');
  readonly zoomEnd = input<string>('bottom top');

  constructor() {
    animateHost(({ kit, host, service }) => {
      if (kit.reduced) return;
      const sel = this.appImageZoom();
      const target = (sel ? host.querySelector<HTMLElement>(sel) : (host.firstElementChild as HTMLElement)) ?? host;
      const mobile = service.matches(MEDIA.mobile);
      const soften = (v: number) => (mobile ? 1 + (v - 1) * 0.5 : v);
      kit.gsap.fromTo(
        target,
        { scale: soften(this.zoomFrom()), transformOrigin: this.zoomOrigin() },
        {
          scale: soften(this.zoomTo()),
          ease: ease('base'),
          scrollTrigger: { trigger: host, start: this.zoomStart(), end: this.zoomEnd(), scrub: 0.25 },
        },
      );
    });
  }
}

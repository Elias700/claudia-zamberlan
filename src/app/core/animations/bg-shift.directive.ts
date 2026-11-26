import { Directive, computed, input } from '@angular/core';
import { animateHost } from './animate-host';

export type SectionTheme = 'light' | 'stone' | 'dark';

/**
 * Troca de cor por seção (clone: initThemeChange — A19).
 * - O host recebe a classe `theme-<tema>` já no SSR (as cores funcionam sem JS).
 * - Quando a seção passa por trás do header, grava `data-header-theme` no <html>
 *   para o header ajustar o contraste.
 * - Se houver um filho `[data-bg-layer]`, ele é revelado com clip-path no scrub de entrada
 *   (a "troca de cor de fundo" anima só clip-path, nunca background-color).
 */
@Directive({
  selector: '[appBgShift]',
  host: {
    '[class.theme-light]': 'theme() === "light"',
    '[class.theme-stone]': 'theme() === "stone"',
    '[class.theme-dark]': 'theme() === "dark"',
  },
})
export class BgShiftDirective {
  readonly appBgShift = input<SectionTheme | ''>('light');
  protected readonly theme = computed<SectionTheme>(() => this.appBgShift() || 'light');

  constructor() {
    animateHost(({ kit, host }) => {
      const { gsap, ScrollTrigger } = kit;
      const root = document.documentElement;
      const theme = this.theme();
      const headerLine = () => {
        const v = parseFloat(getComputedStyle(root).getPropertyValue('scroll-padding-top')) || 72;
        return v / 2;
      };

      ScrollTrigger.create({
        trigger: host,
        start: () => `top top+=${headerLine()}`,
        end: () => `bottom top+=${headerLine()}`,
        onToggle: (self) => {
          if (self.isActive) root.dataset['headerTheme'] = theme;
        },
      });

      const layer = host.querySelector<HTMLElement>('[data-bg-layer]');
      if (layer && !kit.reduced) {
        gsap.fromTo(
          layer,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: host, start: 'top bottom', end: 'top 20%', scrub: 0.5 },
          },
        );
      }
    });
  }
}

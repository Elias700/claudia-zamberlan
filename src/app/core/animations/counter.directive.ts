import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MOTION, ease } from './motion';

/**
 * Contador animado. SOMENTE com números reais confirmados (AGENTS.md §6).
 * O template deve renderizar o valor final (SSR/sem JS mostra o número certo);
 * a diretiva conta de 0 até `appCounter` quando entra na viewport.
 */
@Directive({ selector: '[appCounter]' })
export class CounterDirective {
  readonly appCounter = input.required<number>();
  readonly counterDecimals = input<number>(0);
  readonly counterPrefix = input<string>('');
  readonly counterSuffix = input<string>('');

  constructor() {
    animateHost(({ kit, host }) => {
      if (kit.reduced) return;
      const fmt = new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: this.counterDecimals(),
        maximumFractionDigits: this.counterDecimals(),
      });
      const render = (v: number) => {
        host.textContent = `${this.counterPrefix()}${fmt.format(v)}${this.counterSuffix()}`;
      };
      const finalText = host.textContent;
      const state = { v: 0 };
      render(0);
      kit.ScrollTrigger.create({
        trigger: host,
        start: 'top 90%',
        once: true,
        onEnter: () =>
          kit.gsap.to(state, {
            v: this.appCounter(),
            duration: MOTION.durL * 1.6,
            ease: ease('out'),
            onUpdate: () => render(state.v),
          }),
      });
      return () => {
        host.textContent = finalText;
      };
    });
  }
}

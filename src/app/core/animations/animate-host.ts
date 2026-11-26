import { DestroyRef, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { AnimKit, ScrollAnimationService } from './scroll-animation.service';

export type AnimCleanup = () => void;

export interface AnimSetupContext<T extends HTMLElement> {
  readonly kit: AnimKit;
  readonly host: T;
  readonly service: ScrollAnimationService;
}

/**
 * Padrão comum de todas as diretivas de animação (AGENTS.md §4):
 * - roda só no browser, depois do primeiro render (afterNextRender) — seguro para SSR/hidratação;
 * - fora da zona do Angular;
 * - tudo criado dentro de gsap.context() é revertido no DestroyRef (ScrollTriggers, tweens, splits);
 * - marca o host com .is-anim-ready quando o estado inicial já foi aplicado.
 *
 * Deve ser chamado no construtor (contexto de injeção).
 */
export function animateHost<T extends HTMLElement = HTMLElement>(
  setup: (ctx: AnimSetupContext<T>) => AnimCleanup | void,
): void {
  const host = inject<ElementRef<T>>(ElementRef).nativeElement;
  const service = inject(ScrollAnimationService);
  const zone = inject(NgZone);
  const destroyRef = inject(DestroyRef);

  let destroyed = false;
  let revert: (() => void) | null = null;

  destroyRef.onDestroy(() => {
    destroyed = true;
    revert?.();
    revert = null;
  });

  afterNextRender(() => {
    service
      .kit()
      .then((kit) => {
        if (destroyed) return;
        zone.runOutsideAngular(() => {
          let extraCleanup: AnimCleanup | void;
          const gctx = kit.gsap.context(() => {
            extraCleanup = setup({ kit, host, service });
          }, host);
          host.classList.add('is-anim-ready');
          revert = () => {
            extraCleanup?.();
            gctx.revert();
          };
        });
      })
      .catch((err: unknown) => {
        // Se a lib falhar, o conteúdo continua visível (nunca fica escondido).
        host.classList.add('is-anim-ready');
        console.error('[animateHost]', err);
      });
  });
}

/** Lê um seletor relativo ao host (inclui o próprio host se não houver match e `fallbackToHost`). */
export function queryAll<T extends Element = HTMLElement>(
  host: HTMLElement,
  selector: string | null | undefined,
  fallbackToHost = true,
): T[] {
  if (!selector) return fallbackToHost ? [host as unknown as T] : [];
  const found = Array.from(host.querySelectorAll<T & Element>(selector)) as T[];
  return found.length || !fallbackToHost ? found : [host as unknown as T];
}

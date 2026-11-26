import { Directive, ElementRef, inject, input } from '@angular/core';
import { animateHost } from './animate-host';
import { AnimKit } from './scroll-animation.service';
import { PinSectionDirective } from './pin-section.directive';
import { ease } from './motion';

/**
 * Animação de assinatura "os elos se unindo" (AGENTS.md §4; docs/clone-analysis.md §4).
 *
 * Partes esperadas dentro do host (ver shared/link-merge):
 *   [data-merge="left"]        MÉDICO
 *   [data-merge="right"]       EQUIPE
 *   [data-merge="plus"]        o "+" que se forma no encontro
 *   [data-merge="ring-left"]   elo SVG (circle/path) da esquerda
 *   [data-merge="ring-right"]  elo SVG da direita
 *   [data-merge="context"]     "A força do" / "a força da"
 *
 * Timeline (progresso 0 → 1):
 *   0.00–0.45  MÉDICO e EQUIPE vêm das bordas opostas até o centro
 *   0.25–0.62  os dois elos se desenham (stroke-dashoffset) e se aproximam até se entrelaçar
 *   0.52–0.74  o "+" se forma: scale 0 → 1 girando −90° → 0°
 *   0.70–0.92  "A força do" / "a força da" completam a frase
 *
 * Modos:
 * - Dentro de um [appPinSection] (manifesto): scrub preso à área fixa. No mobile/sem pin,
 *   vira uma sequência curta tocada uma vez; com reduced-motion fica a frase completa.
 * - Fora de pin (variante compacta do contato): scrub curto enquanto a frase cruza a tela.
 * O estado final é o CSS padrão: sem JS, a frase aparece completa.
 */
@Directive({ selector: '[appLinkMerge]' })
export class LinkMergeDirective {
  readonly appLinkMerge = input<'full' | 'compact' | ''>('full');

  private readonly pin = inject(PinSectionDirective, { optional: true });

  constructor() {
    if (this.pin) {
      const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
      this.pin.register({
        build: (tl, kit) => this.build(tl, host, kit),
        fallback: (kit, reduced) => {
          if (reduced) return;
          const tl = kit.gsap.timeline({ paused: true });
          this.build(tl, host, kit);
          tl.timeScale(1 / 1.8); // ≈ 1,8s no total
          kit.ScrollTrigger.create({ trigger: host, start: 'top 75%', once: true, onEnter: () => tl.play() });
        },
      });
      return;
    }

    animateHost(({ kit, host }) => {
      if (kit.reduced) return;
      const tl = kit.gsap.timeline({
        scrollTrigger: { trigger: host, start: 'top 90%', end: 'center 55%', scrub: 0.6 },
      });
      this.build(tl, host, kit);
    });
  }

  private build(tl: gsap.core.Timeline, host: HTMLElement, { gsap }: AnimKit): void {
    const q = <T extends Element = HTMLElement>(sel: string) => host.querySelectorAll<T & Element>(`[data-merge="${sel}"]`);
    const left = q('left');
    const right = q('right');
    const plus = q('plus');
    const ringL = q<SVGGeometryElement>('ring-left');
    const ringR = q<SVGGeometryElement>('ring-right');
    const context = q('context');
    const compact = this.appLinkMerge() === 'compact';
    const travel = () => window.innerWidth * (compact ? 0.25 : 0.42);

    // 1. MÉDICO e EQUIPE vêm de lados opostos.
    tl.fromTo(left, { x: () => -travel(), opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: ease('out') }, 0);
    tl.fromTo(right, { x: () => travel(), opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: ease('out') }, 0);

    // 2. Os elos se desenham e se aproximam até entrelaçar.
    [...Array.from(ringL), ...Array.from(ringR)].forEach((ring) => {
      const len = typeof ring.getTotalLength === 'function' ? ring.getTotalLength() : 400;
      gsap.set(ring, { strokeDasharray: len });
      tl.fromTo(
        ring,
        { strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.3, ease: ease('write') },
        0.25,
      );
    });
    if (ringL.length) tl.fromTo(ringL, { x: -70 }, { x: 0, duration: 0.37, ease: ease('inOut') }, 0.25);
    if (ringR.length) tl.fromTo(ringR, { x: 70 }, { x: 0, duration: 0.37, ease: ease('inOut') }, 0.25);

    // 3. O "+" se forma no ponto de encontro.
    tl.fromTo(
      plus,
      { scale: 0, rotate: -90, opacity: 0 },
      { scale: 1, rotate: 0, opacity: 1, duration: 0.22, ease: ease('out') },
      0.52,
    );

    // 4. A frase se completa.
    tl.fromTo(
      context,
      { opacity: 0, y: '0.6em' },
      { opacity: 1, y: 0, duration: 0.2, stagger: 0.04, ease: ease('out') },
      0.7,
    );

    // Respiro no fim (a frase completa fica parada antes de soltar o pin).
    tl.to({}, { duration: 0.08 });
  }
}

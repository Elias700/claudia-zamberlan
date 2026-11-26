import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { PinSectionDirective } from '../../core/animations/pin-section.directive';
import { AnimKit } from '../../core/animations/scroll-animation.service';
import { MOTION, ease } from '../../core/animations/motion';
import { BASE_TEXT, PROBLEM } from '../../core/data/site-content';

/**
 * "O problema" — a virada (clone: pin com fases A16/A17 + reveals A2/A4/A6).
 * Desktop/tablet (pin, scrub):
 *   1. o texto-base aparece;
 *   2. "Atender mais. / Trabalhar mais. / Resolver tudo sozinho." se acumulam, grandes e desalinhadas;
 *   3. na virada, se reorganizam num grid limpo, ficam esmaecidas e recebem um traço;
 *   4. aparece: "Mas chega um momento… O problema passa a ser estrutura, liderança e gestão."
 * < 768px: a mesma narrativa em reveals sequenciais, sem pin. Reduced-motion: tudo estático.
 * O estado final é o CSS padrão (sem JS a seção é legível).
 */
@Component({
  selector: 'app-problem',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, PinSectionDirective],
  templateUrl: './problem.component.html',
  styleUrl: './problem.component.scss',
})
export class ProblemComponent {
  private readonly pin = viewChild.required(PinSectionDirective);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly belief = BASE_TEXT.belief;
  protected readonly p = PROBLEM;
  /** "O problema passa a ser estrutura, liderança e gestão." com as 3 palavras destacadas. */
  protected readonly keyParts = [
    { text: 'O problema passa a ser ', accent: false },
    { text: 'estrutura', accent: true },
    { text: ', ', accent: false },
    { text: 'liderança', accent: true },
    { text: ' e ', accent: false },
    { text: 'gestão', accent: true },
    { text: '.', accent: false },
  ];

  constructor() {
    // Registra antes do setup assíncrono do appPinSection (que espera o chunk do GSAP).
    afterNextRender(() => {
      this.pin().register({
        build: (tl, kit) => this.buildPinned(tl, kit),
        fallback: (kit, reduced) => !reduced && this.buildReveals(kit),
      });
    });
  }

  private parts() {
    const scope = this.host;
    const q = (sel: string) => Array.from(scope.querySelectorAll<HTMLElement>(`[data-p="${sel}"]`));
    return {
      belief: q('belief'),
      burdens: q('burden'),
      strikes: q('strike'),
      lead: q('lead'),
      key: q('key'),
      underlines: q('uline'),
    };
  }

  private buildPinned(tl: gsap.core.Timeline, kit: AnimKit): void {
    void kit;
    const { belief, burdens, strikes, lead, key, underlines } = this.parts();
    const messy = [
      { rotate: -5, xf: 0.55, yf: 0.16 },
      { rotate: 3.5, xf: 0, yf: 0.24 },
      { rotate: -2, xf: -0.55, yf: 0.32 },
    ];
    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;

    tl.fromTo(belief, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.08, ease: ease('out') }, 0);

    // As frases se acumulam: grandes, pesadas e fora do lugar.
    burdens.forEach((el, i) => {
      const m = messy[i] ?? messy[0];
      tl.fromTo(
        el,
        { opacity: 0, x: () => m.xf * vw() * 0.3, y: () => vh() * 0.6, scale: 1.7, rotate: m.rotate * 2 },
        { opacity: 1, x: () => m.xf * vw() * 0.3, y: () => m.yf * vh(), scale: 1.7, rotate: m.rotate, duration: 0.12, ease: ease('out') },
        0.1 + i * 0.1,
      );
    });

    // A virada: elas se reorganizam no grid e esmaecem.
    tl.to(burdens, { x: 0, y: 0, scale: 1, rotate: 0, opacity: 0.45, duration: 0.14, stagger: 0.02, ease: ease('inOut') }, 0.5);
    tl.fromTo(strikes, { scaleX: 0 }, { scaleX: 1, duration: 0.08, stagger: 0.03, ease: ease('out') }, 0.6);
    tl.fromTo(lead, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1, ease: ease('out') }, 0.64);
    tl.fromTo(key, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.12, ease: ease('out') }, 0.72);
    tl.fromTo(underlines, { scaleX: 0 }, { scaleX: 1, duration: 0.08, stagger: 0.04, ease: ease('out') }, 0.84);
    tl.to({}, { duration: 0.06 });
  }

  /** Mobile: mesma narrativa em reveals sequenciais (sem pin). */
  private buildReveals(kit: AnimKit): void {
    const { gsap, ScrollTrigger } = kit;
    const { belief, burdens, strikes, lead, key, underlines } = this.parts();
    const reveal =(els: HTMLElement[], extra: gsap.TweenVars = {}) => {
      gsap.set(els, { opacity: 0, y: 28 });
      els.forEach((el, i) =>
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () =>
            gsap.to(el, { opacity: 1, y: 0, duration: MOTION.durL, delay: i * 0.05, ease: ease('out'), ...extra }),
        }),
      );
    };
    reveal(belief);
    reveal(burdens, { opacity: 0.45 });
    gsap.set([...strikes, ...underlines], { scaleX: 0 });
    strikes.forEach((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        once: true,
        onEnter: () => gsap.to(el, { scaleX: 1, duration: MOTION.durM, delay: 0.3, ease: ease('out') }),
      }),
    );
    reveal(lead);
    reveal(key);
    ScrollTrigger.create({
      trigger: key[0],
      start: 'top 80%',
      once: true,
      onEnter: () => gsap.to(underlines, { scaleX: 1, duration: MOTION.durM, stagger: 0.1, delay: 0.4, ease: ease('out') }),
    });
  }
}

import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { PinSectionDirective } from '../../core/animations/pin-section.directive';
import { AnimKit } from '../../core/animations/scroll-animation.service';
import { MOTION, ease } from '../../core/animations/motion';
import { METHOD, SECTIONS } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Como funciona (clone: pin com números grandes — A11/A3 + linha conectora A6).
 * ≥ 992px: área fixa; a linha se preenche e cada etapa "acende" em sequência.
 * < 992px / reduced-motion: lista com reveal / estática.
 * TODO: METHOD.confirmed = false → sequência genérica até a Claudia confirmar o método real.
 */
@Component({
  selector: 'app-method',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, PinSectionDirective, WhatsappButtonComponent],
  template: `
    <section id="metodo" class="method" appBgShift="stone" aria-labelledby="method-title">
      <div class="method__area" appPinSection [pinLength]="2.4" [pinMinWidth]="992">
        <div class="pin-sticky method__stage container">
          <header class="section-head method__head">
            <p class="eyebrow">{{ s.eyebrow }}</p>
            <h2 id="method-title">{{ method.name ?? s.title }}</h2>
          </header>

          <div class="method__rail" aria-hidden="true"><span class="method__fill" data-m="fill"></span></div>

          <ol class="method__steps" role="list">
            @for (step of method.steps; track step.number) {
              <li class="method__step" data-m="step">
                <span class="method__num" data-m="num" aria-hidden="true">{{ step.number }}</span>
                <h3 class="method__title">{{ step.title }}</h3>
                <p class="method__text">{{ step.text }}</p>
              </li>
            }
          </ol>

          <div class="method__cta" data-m="cta">
            <app-whatsapp-button location="metodo" label="Começar pela conversa inicial" />
          </div>
        </div>
      </div>
    </section>
  `,
  styleUrl: './method.component.scss',
})
export class MethodComponent {
  private readonly pin = viewChild.required(PinSectionDirective);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly s = SECTIONS.method;
  protected readonly method = METHOD;

  constructor() {
    afterNextRender(() => {
      this.pin().register({
        build: (tl) => this.buildPinned(tl),
        fallback: (kit, reduced) => !reduced && this.buildReveals(kit),
      });
    });
  }

  private q(sel: string): HTMLElement[] {
    return Array.from(this.host.querySelectorAll<HTMLElement>(`[data-m="${sel}"]`));
  }

  private buildPinned(tl: gsap.core.Timeline): void {
    const steps = this.q('step');
    const nums = this.q('num');
    const n = steps.length;
    tl.fromTo(this.q('fill'), { scaleX: 0 }, { scaleX: 1, duration: 0.85, ease: 'none' }, 0.05);
    steps.forEach((step, i) => {
      const at = 0.05 + (i / Math.max(1, n)) * 0.8;
      tl.fromTo(step, { opacity: 0.18 }, { opacity: 1, duration: 0.12, ease: ease('out') }, at);
      tl.fromTo(nums[i], { yPercent: 40, scale: 0.85 }, { yPercent: 0, scale: 1, duration: 0.12, ease: ease('out') }, at);
    });
    tl.fromTo(this.q('cta'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.08 }, 0.88);
    tl.to({}, { duration: 0.07 });
  }

  private buildReveals({ gsap, ScrollTrigger }: AnimKit): void {
    this.q('step').forEach((el) => {
      gsap.set(el, { opacity: 0, y: 32 });
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: MOTION.durL, ease: ease('out') }),
      });
    });
  }
}

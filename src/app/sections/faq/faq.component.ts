import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { FAQ, SECTIONS } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Dúvidas frequentes (clone: acordeão A31 com "+" → "×").
 * <details>/<summary> nativos: acessível, funciona sem JS e o conteúdo fica no HTML (SEO / FAQPage).
 * `name` compartilhado = um item aberto por vez. Ao abrir/fechar, recalcula os ScrollTriggers.
 */
@Component({
  selector: 'app-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, RevealDirective, SplitTextDirective, WhatsappButtonComponent],
  template: `
    <section id="duvidas" class="section faq" appBgShift="light" aria-labelledby="faq-title">
      <div class="container faq__grid">
        <header class="section-head faq__head">
          <p class="eyebrow">{{ s.eyebrow }}</p>
          <h2 id="faq-title" appSplitText="words">{{ s.title }}</h2>
          <div class="faq__aside" appReveal>
            <p class="t-muted">Ficou alguma dúvida? Pergunte direto para a Claudia.</p>
            <app-whatsapp-button location="faq" variant="outline" />
          </div>
        </header>

        <div class="faq__list" appReveal revealChildren="details" [revealStagger]="0.06">
          @for (item of faq; track item.id; let first = $first) {
            <details class="faq__item" name="faq" [open]="first" (toggle)="onToggle()">
              <summary class="faq__q">
                <span class="faq__q-text">{{ item.question }}</span>
                <span class="faq__icon" aria-hidden="true"><span></span><span></span></span>
              </summary>
              <div class="faq__a">
                <p>{{ item.answer }}</p>
              </div>
            </details>
          }
        </div>
      </div>
    </section>
  `,
  styleUrl: './faq.component.scss',
})
export class FaqComponent {
  private readonly anim = inject(ScrollAnimationService);
  protected readonly s = SECTIONS.faq;
  protected readonly faq = FAQ;

  protected onToggle(): void {
    this.anim.refresh(60);
  }
}

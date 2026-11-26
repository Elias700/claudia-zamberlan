import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { SECTIONS, SERVICES } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Como posso ajudar (clone: reveal em stagger A5 + card hover A30 + "+" girando para "×" A28).
 * Cada card tem CTA de WhatsApp com a mensagem do serviço.
 * TODO: SERVICES ainda não confirmados pela Claudia (confirmed: false) — estrutura sugerida no AGENTS.md.
 */
@Component({
  selector: 'app-services',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, RevealDirective, SplitTextDirective, WhatsappButtonComponent],
  template: `
    <section id="como-trabalho" class="section services" appBgShift="light" aria-labelledby="services-title">
      <div class="container">
        <header class="section-head">
          <p class="eyebrow">{{ s.eyebrow }}</p>
          <h2 id="services-title" appSplitText="words">{{ s.title }}</h2>
          <p class="t-lead t-muted" appReveal="fade">{{ s.intro }}</p>
        </header>

        <ul class="services__list" role="list" appReveal revealChildren=".service" [revealStagger]="0.12">
          @for (service of services; track service.id; let i = $index) {
            <li class="service">
              <article class="service__card" [attr.aria-labelledby]="'servico-' + service.id">
                <div class="service__top">
                  <span class="service__num" aria-hidden="true">{{ (i + 1).toString().padStart(2, '0') }}</span>
                  <span class="service__plus" aria-hidden="true"><span></span><span></span></span>
                </div>
                <h3 [id]="'servico-' + service.id" class="service__title">{{ service.title }}</h3>

                <div class="service__block">
                  <p class="service__label">Para quem é</p>
                  <p class="service__text">{{ service.forWhom }}</p>
                </div>

                <div class="service__block">
                  <p class="service__label">O que trabalho</p>
                  <ul class="service__focus" role="list">
                    @for (item of service.focus; track item) {
                      <li>{{ item }}</li>
                    }
                  </ul>
                </div>

                <app-whatsapp-button
                  class="service__cta"
                  [location]="'servicos-' + service.id"
                  [context]="service.whatsapp"
                  [label]="service.ctaLabel"
                  variant="outline"
                />
              </article>
            </li>
          }
        </ul>

        <div class="services__end" appReveal>
          <p class="t-muted">Não sabe por onde começar? Uma conversa ajuda a entender o momento da sua clínica.</p>
          <app-whatsapp-button location="servicos-fim" />
        </div>
      </div>
    </section>
  `,
  styleUrl: './services.component.scss',
})
export class ServicesComponent {
  protected readonly s = SECTIONS.services;
  protected readonly services = SERVICES;
}

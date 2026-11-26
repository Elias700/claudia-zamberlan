import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { WhatsappService } from '../../core/contact/whatsapp.service';
import { WhatsappContext } from '../../core/data/site-content';
import { IconComponent } from '../icon/icon.component';

/**
 * Botão de WhatsApp (AGENTS.md §7). O link vem SEMPRE do WhatsappService.
 * Uso: <app-whatsapp-button location="hero" context="mentoring" label="Quero saber da mentoria" />
 */
@Component({
  selector: 'app-whatsapp-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <a
      class="wa-btn"
      [class]="'wa-btn--' + variant() + ' wa-btn--' + size()"
      [href]="href()"
      target="_blank"
      rel="noopener"
      [attr.aria-label]="ariaLabel()"
      [attr.data-cta]="'whatsapp-' + location()"
    >
      <app-icon name="whatsapp" class="wa-btn__icon" />
      <span class="wa-btn__label">{{ label() }}</span>
    </a>
  `,
  styleUrl: './whatsapp-button.component.scss',
})
export class WhatsappButtonComponent {
  private readonly whatsapp = inject(WhatsappService);

  /** Mensagem pré-preenchida (WHATSAPP.messages). */
  readonly context = input<WhatsappContext>('default');
  /** Onde o botão está (vira data-cta="whatsapp-<location>" para medir cliques). */
  readonly location = input.required<string>();
  readonly label = input<string>('Conversar no WhatsApp');
  readonly variant = input<'solid' | 'outline' | 'light' | 'ghost'>('solid');
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  protected readonly href = computed(() => this.whatsapp.link(this.context()));
  // O nome acessível começa pelo texto visível (WCAG 2.5.3 — Label in Name).
  protected readonly ariaLabel = computed(
    () => `${this.label()}: conversar com a Claudia pelo WhatsApp, abre em nova aba`,
  );
}

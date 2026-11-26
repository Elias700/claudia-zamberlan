import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LinkMergeDirective } from '../../core/animations/link-merge.directive';
import { POSITIONING } from '../../core/data/site-content';

/**
 * Marcação da assinatura "A força do MÉDICO + a força da EQUIPE." com os dois elos.
 * A animação vem do LinkMergeDirective (hostDirective). Para a versão com pin, coloque este
 * componente dentro de um elemento com [appPinSection].
 *
 * Leitura por leitor de tela: "A força do MÉDICO + a força da EQUIPE." (ordem do DOM);
 * os elos e as barras do "+" são decorativos.
 */
@Component({
  selector: 'app-link-merge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: LinkMergeDirective, inputs: ['appLinkMerge: variant'] }],
  host: {
    class: 'link-merge',
    '[class.link-merge--compact]': 'variant() === "compact"',
  },
  template: `
    <svg class="link-merge__rings" viewBox="0 0 240 140" aria-hidden="true" focusable="false">
      <circle data-merge="ring-left" cx="96" cy="70" r="54" />
      <circle data-merge="ring-right" cx="144" cy="70" r="54" />
    </svg>

    @switch (tag()) {
      @case ('h2') {
        <h2 class="link-merge__sentence"><ng-container [ngTemplateOutlet]="sentence" /></h2>
      }
      @default {
        <p class="link-merge__sentence"><ng-container [ngTemplateOutlet]="sentence" /></p>
      }
    }

    <!-- Conteúdo extra (ex.: frase final). Use data-merge="context" para entrar no fim da timeline. -->
    <ng-content />

    <ng-template #sentence>
      <span class="link-merge__side link-merge__side--left">
        <span class="link-merge__context t-italic" data-merge="context">{{ s.before }}</span>
        <strong class="link-merge__key t-key" data-merge="left">{{ s.key1 }}</strong>
      </span>
      <span class="link-merge__plus" data-merge="plus">
        <span class="visually-hidden">+</span>
        <span class="link-merge__bar" aria-hidden="true"></span>
        <span class="link-merge__bar link-merge__bar--v" aria-hidden="true"></span>
      </span>
      <span class="link-merge__side link-merge__side--right">
        <span class="link-merge__context t-italic" data-merge="context">{{ s.middle }}</span>
        <strong class="link-merge__key t-key" data-merge="right">{{ s.key2 }}<span class="link-merge__dot">.</span></strong>
      </span>
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
  styleUrl: './link-merge.component.scss',
})
export class LinkMergeComponent {
  private readonly merge = inject(LinkMergeDirective);
  /** Input `variant` ('full' | 'compact') vem do hostDirective. */
  protected readonly variant = computed(() => this.merge.appLinkMerge() || 'full');
  /** Tag semântica da frase: h2 no manifesto, p no contato. */
  readonly tag = input<'h2' | 'p'>('p');

  protected readonly s = POSITIONING.signature;
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { TESTIMONIALS } from '../../core/data/testimonials';

/**
 * Depoimentos — SOMENTE reais e autorizados (AGENTS.md §6).
 * O componente pai só o renderiza quando TESTIMONIALS.enabled = true e houver itens.
 */
@Component({
  selector: 'app-testimonials',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, RevealDirective],
  template: `
    <section id="depoimentos" class="section" appBgShift="light" aria-labelledby="testimonials-title">
      <div class="container">
        <header class="section-head">
          <p class="eyebrow">Depoimentos</p>
          <h2 id="testimonials-title">Quem já fortaleceu os elos da clínica</h2>
        </header>
        <ul class="testimonials" role="list" appReveal revealChildren="li">
          @for (t of items; track t.name) {
            <li>
              <figure>
                <blockquote>
                  <p>{{ t.quote }}</p>
                </blockquote>
                <figcaption>
                  <strong>{{ t.name }}</strong>
                  @if (t.role) {
                    <span>{{ t.role }}</span>
                  }
                  @if (t.clinic) {
                    <span>{{ t.clinic }}</span>
                  }
                </figcaption>
              </figure>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .testimonials {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
      gap: var(--space-m);
      margin: 0;
      padding: 0;
    }
    figure {
      display: grid;
      gap: var(--space-m);
      margin: 0;
      padding: var(--space-l) var(--space-m);
      border-top: 1px solid var(--line);
    }
    blockquote {
      margin: 0;
      font-family: var(--font-display);
      font-size: var(--fs-h3);
      line-height: 1.3;
    }
    figcaption {
      display: grid;
      font-size: var(--fs-small);
      color: var(--fg-muted);
    }
    strong {
      color: var(--fg);
    }
  `,
})
export class TestimonialsComponent {
  protected readonly items = TESTIMONIALS.items;
}

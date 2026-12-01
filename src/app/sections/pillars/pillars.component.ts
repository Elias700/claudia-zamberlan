import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { HorizontalScrollDirective } from '../../core/animations/horizontal-scroll.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { PILLARS, SECTIONS } from '../../core/data/site-content';

/**
 * Os 5 pilares (clone: scroll horizontal em pin A12 + título em contra-movimento A13 +
 * traço revelado A14). A linha dentro do track cresce com o scroll e "conecta" os painéis (os elos).
 * < 992px / reduced-motion: cards empilhados com reveal.
 */
@Component({
  selector: 'app-pillars',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, HorizontalScrollDirective, RevealDirective, SplitTextDirective],
  template: `
    <section id="pilares" class="pillars" appBgShift="stone" aria-labelledby="pillars-title">
      <div class="pillars__area" appHorizontalScroll>
        <div class="pin-sticky pillars__sticky">
          <div class="pillars__track" data-h-track>
            <header class="pillars__intro">
              <h2 id="pillars-title" class="pillars__title" appSplitText="words" data-h-drift>{{ s.title }}</h2>
              <p class="pillars__lead" appReveal="fade" [revealDelay]="0.3">{{ s.intro }}</p>
            </header>

            <ol class="pillars__list" role="list">
              @for (pillar of pillars; track pillar.id) {
                <li class="pillar" data-h-reveal>
                  <article class="pillar__card" [attr.aria-labelledby]="'pilar-' + pillar.id">
                    <div class="pillar__head">
                      <span class="pillar__num" aria-hidden="true">{{ pillar.number }}</span>
                      <span class="pillar__badge" aria-hidden="true">
                        <svg class="pillar__links" viewBox="0 0 40 24" focusable="false">
                          <circle cx="15" cy="12" r="9" />
                          <circle cx="25" cy="12" r="9" />
                        </svg>
                      </span>
                    </div>
                    <h3 [id]="'pilar-' + pillar.id" class="pillar__title">{{ pillar.title }}</h3>
                    @for (line of pillar.text; track $index) {
                      <p class="pillar__text">{{ line }}</p>
                    }
                  </article>
                </li>
              }
            </ol>

            <span class="pillars__line" data-h-progress aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </section>
  `,
  styleUrl: './pillars.component.scss',
})
export class PillarsComponent {
  protected readonly s = SECTIONS.pillars;
  protected readonly pillars = PILLARS;
}

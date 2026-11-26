import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { PinSectionDirective } from '../../core/animations/pin-section.directive';
import { SECTIONS } from '../../core/data/site-content';
import { LinkMergeComponent } from '../../shared/link-merge/link-merge.component';

/**
 * Manifesto — a assinatura. Área fixa com scrub (clone A16): MÉDICO e EQUIPE vêm de lados opostos,
 * os elos se desenham e entrelaçam, o "+" se forma e a frase se completa (appLinkMerge).
 * Fundo: troca de areia para petróleo por clip-path na entrada (appBgShift + [data-bg-layer]).
 * < 768px ou reduced-motion: sem pin (sequência curta tocada uma vez / frase estática).
 */
@Component({
  selector: 'app-manifesto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, PinSectionDirective, LinkMergeComponent],
  template: `
    <section id="manifesto" class="manifesto" appBgShift="dark" aria-label="Manifesto">
      <span class="manifesto__bg" data-bg-layer aria-hidden="true"></span>
      <div class="manifesto__area" appPinSection [pinLength]="2.6">
        <div class="pin-sticky manifesto__stage">
          <p class="eyebrow manifesto__eyebrow">{{ s.eyebrow }}</p>
          <app-link-merge tag="h2" variant="full">
            <p class="manifesto__after t-italic" data-merge="context">{{ s.after }}</p>
          </app-link-merge>
        </div>
      </div>
    </section>
  `,
  styleUrl: './manifesto.component.scss',
})
export class ManifestoComponent {
  protected readonly s = SECTIONS.manifesto;
}

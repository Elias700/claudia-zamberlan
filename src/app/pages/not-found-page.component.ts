import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BgShiftDirective } from '../core/animations/bg-shift.directive';
import { SeoService } from '../core/seo/seo.service';
import { WhatsappButtonComponent } from '../shared/whatsapp-button/whatsapp-button.component';

/**
 * 404. Pré-renderizada em /404 e copiada para /404.html no build (scripts/postbuild.mjs),
 * que o Vercel serve com status 404 para qualquer URL inexistente. noindex.
 */
@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, WhatsappButtonComponent],
  template: `
    <section id="inicio" class="section not-found" appBgShift="light" aria-labelledby="nf-title">
      <div class="container--narrow">
        <p class="eyebrow">Erro 404</p>
        <h1 id="nf-title">Esta página não existe.</h1>
        <p class="t-lead t-muted">O endereço pode ter mudado. Volte para o início ou fale direto com a Claudia.</p>
        <div class="cta-row">
          <a class="btn-link" href="/">Voltar para o início</a>
          <app-whatsapp-button location="404" />
        </div>
      </div>
    </section>
  `,
  styles: `
    .not-found {
      min-height: 80svh;
      display: grid;
      align-content: center;
      padding-top: calc(var(--header-h) + var(--space-xl));
    }
    h1 {
      font-size: var(--fs-h1);
      margin: var(--space-s) 0 var(--space-m);
    }
    .cta-row {
      margin-top: var(--space-l);
    }
  `,
})
export class NotFoundPageComponent {
  constructor() {
    inject(SeoService).setPage({
      title: 'Página não encontrada | Claudia Zamberlan',
      description:
        'A página que você procura não existe ou mudou de endereço. Conheça a mentoria e a consultoria de gestão para médicos e clínicas de Claudia Zamberlan.',
      path: '/404',
      robots: 'noindex, follow',
    });
  }
}

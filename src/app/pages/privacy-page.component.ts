import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BgShiftDirective } from '../core/animations/bg-shift.directive';
import { BRAND, CONTACT, PRIVACY, PRIVACY_ROUTE } from '../core/data/site-content';
import { websiteLd } from '../core/seo/json-ld';
import { SeoService } from '../core/seo/seo.service';
import { WhatsappButtonComponent } from '../shared/whatsapp-button/whatsapp-button.component';

/**
 * Política de privacidade (LGPD).
 * TODO: substituir pelo texto revisado juridicamente (PRIVACY.text). Enquanto isso, o texto-base
 * abaixo descreve APENAS o que o site faz hoje (formulário → WhatsApp, sem cookies de rastreamento).
 * Se forem adicionados analytics/pixels, este texto precisa ser atualizado.
 */
@Component({
  selector: 'app-privacy-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgShiftDirective, WhatsappButtonComponent],
  template: `
    <article class="section privacy" appBgShift="light" aria-labelledby="privacy-title">
      <div class="container--narrow">
        <p class="eyebrow">LGPD</p>
        <h1 id="privacy-title">Política de privacidade</h1>

        @if (privacy.text) {
          <p>{{ privacy.text }}</p>
        } @else {
          <p>
            Esta política explica como {{ brand.personName }} ({{ brand.company }}) trata os dados pessoais
            enviados por este site, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
          </p>

          <h2>Quais dados coletamos</h2>
          <p>
            Pelo formulário de contato: nome, especialidade, nome da clínica, cidade, interesse e o contato
            informado (telefone ou e-mail). Só são coletados os dados que você preencher.
          </p>

          <h2>Para que usamos</h2>
          <p>
            Exclusivamente para responder ao seu contato sobre mentoria, consultoria, desenvolvimento de equipes
            ou palestras. Os dados não são vendidos nem compartilhados para fins de publicidade.
          </p>

          <h2>WhatsApp</h2>
          <p>
            Ao clicar nos botões de WhatsApp ou enviar o formulário, você é direcionado ao WhatsApp, um serviço
            de terceiros com política de privacidade própria. A mensagem só é enviada se você confirmar o envio
            no aplicativo.
          </p>

          <h2>Cookies</h2>
          <p>
            Este site não utiliza cookies de rastreamento ou de publicidade. Usamos apenas o armazenamento local
            do navegador para lembrar que a animação de abertura já foi exibida na sessão.
          </p>

          <h2>Seus direitos</h2>
          <p>
            Você pode pedir a qualquer momento a confirmação, o acesso, a correção ou a exclusão dos seus dados,
            entrando em contato pelos canais deste site.
          </p>
          @if (contact.email) {
            <p>E-mail: <a [href]="'mailto:' + contact.email">{{ contact.email }}</a></p>
          }
        }

        <div class="privacy__cta">
          <app-whatsapp-button location="privacidade" variant="outline" />
          <a class="btn-link" href="/">Voltar para o início</a>
        </div>
      </div>
    </article>
  `,
  styles: `
    .privacy {
      padding-top: calc(var(--header-h) + var(--space-xl));
    }
    h1 {
      font-size: var(--fs-h1);
      margin: var(--space-s) 0 var(--space-l);
    }
    h2 {
      font-size: var(--fs-h3);
      margin: var(--space-l) 0 var(--space-xs);
    }
    p {
      color: var(--fg-muted);
      max-width: 42rem;
    }
    .privacy__cta {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-m);
      align-items: center;
      margin-top: var(--space-xl);
    }
  `,
})
export class PrivacyPageComponent {
  protected readonly brand = BRAND;
  protected readonly contact = CONTACT;
  protected readonly privacy = PRIVACY;

  constructor() {
    inject(SeoService).setPage({
      title: 'Política de privacidade | Claudia Zamberlan',
      description:
        'Como Claudia Zamberlan trata os dados enviados pelo site: o que é coletado no formulário de contato, para que é usado e como exercer seus direitos pela LGPD.',
      path: PRIVACY_ROUTE,
      jsonLd: [websiteLd()],
    });
  }
}

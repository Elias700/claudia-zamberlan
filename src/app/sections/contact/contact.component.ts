import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { ContactService } from '../../core/contact/contact.service';
import { CONTACT, CONTACT_FORM, POSITIONING, PRIVACY_ROUTE, SECTIONS } from '../../core/data/site-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { LinkMergeComponent } from '../../shared/link-merge/link-merge.component';
import { SelectComponent } from '../../shared/select/select.component';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

type FieldName = 'name' | 'specialty' | 'clinic' | 'city' | 'interest' | 'contact' | 'consent';

/**
 * Contato / CTA final (clone: footer em janela A18 → aqui reveal + appLinkMerge compacto).
 * - Botões de WhatsApp (geral e palestras), e-mail e redes (só quando informados).
 * - Formulário opcional (AGENTS.md §9): labels visíveis, erros associados (aria-describedby),
 *   consentimento LGPD. Envio pelo ContactService (sem endpoint → abre o WhatsApp com os dados).
 * [data-hide-fab]: o botão flutuante some aqui para não cobrir os CTAs.
 */
@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    BgShiftDirective,
    RevealDirective,
    SplitTextDirective,
    IconComponent,
    LinkMergeComponent,
    SelectComponent,
    WhatsappButtonComponent,
  ],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly contactService = inject(ContactService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly s = SECTIONS.contact;
  protected readonly closing = POSITIONING.closing;
  protected readonly contact = CONTACT;
  protected readonly interests = CONTACT_FORM.interests;
  protected readonly privacyRoute = PRIVACY_ROUTE;

  protected readonly submitted = signal(false);
  protected readonly sending = signal(false);
  protected readonly status = signal<{ kind: 'ok' | 'whatsapp' | 'error'; text: string } | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    specialty: [''],
    clinic: [''],
    city: [''],
    interest: ['', Validators.required],
    contact: ['', [Validators.required, Validators.minLength(6)]],
    consent: [false, Validators.requiredTrue],
  });

  private readonly messages: Record<FieldName, string> = {
    name: 'Informe seu nome.',
    specialty: '',
    clinic: '',
    city: '',
    interest: 'Escolha o que você procura.',
    contact: 'Informe um telefone ou e-mail para retorno.',
    consent: 'Para enviar, é preciso concordar com o uso dos dados para retorno do contato.',
  };

  protected invalid(name: FieldName): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  protected error(name: FieldName): string {
    return this.messages[name];
  }

  protected async submit(): Promise<void> {
    this.submitted.set(true);
    this.status.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Foco no primeiro campo inválido.
      queueMicrotask(() => this.host.querySelector<HTMLElement>('.field [aria-invalid="true"]')?.focus());
      return;
    }
    this.sending.set(true);
    const result = await this.contactService.send(this.form.getRawValue());
    this.sending.set(false);

    if (result.kind === 'whatsapp') {
      window.open(result.url, '_blank', 'noopener');
      this.status.set({
        kind: 'whatsapp',
        text: 'Abrimos o WhatsApp com a sua mensagem pronta. É só enviar.',
      });
    } else if (result.kind === 'sent') {
      this.status.set({ kind: 'ok', text: 'Mensagem enviada. Obrigada! Em breve a Claudia entra em contato.' });
      this.form.reset();
      this.submitted.set(false);
    } else {
      this.status.set({
        kind: 'error',
        text: 'Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.',
      });
    }
  }
}

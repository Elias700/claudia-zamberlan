import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CONTACT_FORM, PRIVACY } from '../data/site-content';
import { WhatsappService } from './whatsapp.service';

export interface ContactRequest {
  name: string;
  specialty: string;
  clinic: string;
  city: string;
  interest: string;
  contact: string;
  consent: boolean;
}

export type ContactResult = { kind: 'sent' } | { kind: 'whatsapp'; url: string } | { kind: 'error' };

/**
 * Envio do formulário de contato (AGENTS.md §9), desacoplado da UI.
 * - Com endpoint (PRIVACY.formEndpoint): POST JSON.
 * - Sem endpoint (TODO): monta uma mensagem e devolve o link do WhatsApp com os dados preenchidos,
 *   usando o mesmo WhatsappService dos botões.
 */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly whatsapp = inject(WhatsappService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  async send(data: ContactRequest): Promise<ContactResult> {
    const endpoint = PRIVACY.formEndpoint as string; // TODO: definir endpoint
    if (!endpoint || !this.isBrowser) {
      return { kind: 'whatsapp', url: this.whatsapp.linkWithText(this.toMessage(data)) };
    }
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, consentAt: new Date().toISOString() }),
      });
      return res.ok ? { kind: 'sent' } : { kind: 'error' };
    } catch {
      return { kind: 'error' };
    }
  }

  toMessage(d: ContactRequest): string {
    const interest = CONTACT_FORM.interests.find((i) => i.value === d.interest)?.label ?? d.interest;
    const lines = [
      `Olá, Claudia! Vim pelo site.`,
      `Nome: ${d.name}`,
      d.specialty && `Especialidade: ${d.specialty}`,
      d.clinic && `Clínica: ${d.clinic}`,
      d.city && `Cidade: ${d.city}`,
      `Interesse: ${interest}`,
      `Melhor contato: ${d.contact}`,
    ];
    return lines.filter(Boolean).join('\n');
  }
}

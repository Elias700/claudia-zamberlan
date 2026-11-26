import { Injectable, PLATFORM_ID, inject, isDevMode } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { WHATSAPP, WhatsappContext } from '../data/site-content';

/**
 * Único ponto que monta links do WhatsApp (AGENTS.md §7).
 * Nenhum componente deve montar `wa.me` por conta própria.
 */
@Injectable({ providedIn: 'root' })
export class WhatsappService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private warned = false;

  /** Número configurado (só dígitos) ou '' quando ainda não informado. */
  get number(): string {
    return WHATSAPP.number.replace(/\D/g, '');
  }

  get hasNumber(): boolean {
    return this.number.length > 0;
  }

  message(context: WhatsappContext = 'default'): string {
    return WHATSAPP.messages[context] ?? WHATSAPP.messages.default;
  }

  /**
   * Com número: https://wa.me/<number>?text=<mensagem>
   * Sem número: https://wa.me/?text=<mensagem> (o usuário escolhe o contato) + aviso em dev.
   */
  link(context: WhatsappContext = 'default'): string {
    return this.linkWithText(this.message(context));
  }

  /** Link com um texto livre (ex.: resumo do formulário de contato). */
  linkWithText(message: string): string {
    const text = encodeURIComponent(message);
    if (!this.hasNumber) {
      this.warnMissingNumber();
      return `https://wa.me/?text=${text}`;
    }
    return `https://wa.me/${this.number}?text=${text}`;
  }

  private warnMissingNumber(): void {
    if (this.warned || !this.isBrowser || !isDevMode()) return;
    this.warned = true;
    console.warn(
      '[WhatsappService] WHATSAPP.number está vazio em src/app/core/data/site-content.ts — ' +
        'os botões abrem https://wa.me/?text=... sem destinatário.',
    );
  }
}

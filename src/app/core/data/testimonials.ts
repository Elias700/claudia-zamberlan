/**
 * Depoimentos (AGENTS.md §6): SOMENTE textos reais fornecidos pela Claudia,
 * com nome, especialidade e clínica apenas com autorização expressa.
 * A seção só é renderizada quando `enabled` for true e houver itens.
 */

export interface Testimonial {
  readonly quote: string;
  readonly name: string;
  readonly role?: string; // especialidade/cargo (com autorização)
  readonly clinic?: string; // nome da clínica (com autorização)
  /** Vídeo de depoimento (id em media.ts), se houver. */
  readonly videoId?: string;
}

export const TESTIMONIALS = {
  enabled: false, // TODO: ativar quando houver depoimentos reais autorizados
  items: [] as readonly Testimonial[],
} as const;

/**
 * Inventário de mídia (docs/clone-analysis.md §5). Use SOMENTE arquivos que existem em public/.
 *
 * Imagens: `src` é a base sem largura/extensão. O loader (core/media/image-loader.ts) monta
 * `/<src>-<largura>w.webp` com as larguras em IMAGE_WIDTHS, geradas a partir dos originais.
 */

export const IMAGE_WIDTHS = [480, 768, 1080, 1440] as const;

export interface ImageAsset {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** '' para imagem decorativa. */
  readonly alt: string;
  /** Larguras geradas em public/ (o loader nunca pede uma que não existe). */
  readonly widths: readonly number[];
}

export const IMAGES = {
  /** Hero (LCP, priority) — original: public/snapinsta-1795697714019.jpg (WebP). */
  portraitBlackSuit: {
    src: 'images/claudia-terno-preto',
    width: 1440,
    height: 1920,
    alt: 'Claudia Zamberlan, mentora e consultora de gestão para médicos, de terno preto em retrato de estúdio',
    widths: IMAGE_WIDTHS,
  },
  /** Sobre — original: public/snapinsta-1795697684279.jpg (WebP). */
  portraitGreenBlazer: {
    src: 'images/claudia-blazer-verde',
    width: 1440,
    height: 1920,
    alt: 'Claudia Zamberlan sentada, de blazer verde, em retrato de estúdio',
    widths: IMAGE_WIDTHS,
  },
  /**
   * Palestras — recorte da foto do post (public/snapinsta-1795697587234.jpg), só a região do retrato,
   * sem o texto/logo gravados no post.
   */
  portraitWhiteSuit: {
    src: 'images/claudia-terno-branco',
    width: 580,
    height: 1000,
    alt: 'Claudia Zamberlan de terno branco, sorrindo, em retrato de estúdio',
    widths: [480, 580],
  },
} as const satisfies Record<string, ImageAsset>;

/** Valor para `ngSrcset` com as larguras que existem (ex.: "480w, 768w, 1080w, 1440w"). */
export const srcsetOf = (img: ImageAsset): string => img.widths.map((w) => `${w}w`).join(', ');

/** Larguras disponíveis por `src` (usado pelo image loader). */
export const IMAGE_WIDTHS_BY_SRC: Readonly<Record<string, readonly number[]>> = Object.fromEntries(
  Object.values(IMAGES).map((img) => [img.src, img.widths]),
);

// TODO: fotos de palestras/palco, reuniões e equipes (não há em public/ ainda).

export type VideoKind = 'decorative' | 'content';

export interface VideoAsset {
  readonly id: string;
  readonly kind: VideoKind;
  readonly src: string;
  readonly type: string;
  readonly poster: string;
  readonly width: number;
  readonly height: number;
  /** Tamanho em bytes do arquivo servido (decide se toca no mobile — decorativos ≤ 3 MB). */
  readonly bytes: number;
  /** ISO 8601 (JSON-LD VideoObject). */
  readonly duration: string;
  readonly title: string;
  readonly description: string;
  /** Arquivo .vtt de legendas. null = TODO (avisar no relatório). */
  readonly captions: string | null;
  /** true se o vídeo tem legendas gravadas na imagem (open captions). */
  readonly burnedInCaptions: boolean;
  readonly transcript: string | null;
  /** ISO 8601. null = TODO. */
  readonly uploadDate: string | null;
}

export const VIDEOS = {
  /**
   * Conteúdo: Claudia falando para a câmera (43s, 720×1280 vertical, com legendas gravadas).
   * Original intacto: public/AQNN…DJUjw.mp4 (5,0 MB) → otimizado 3,4 MB.
   */
  presentation: {
    id: 'claudia-apresentacao',
    kind: 'content',
    src: '/videos/optimized/claudia-apresentacao-720p.mp4',
    type: 'video/mp4',
    poster: '/videos/optimized/claudia-apresentacao-poster-720w.webp',
    width: 720,
    height: 1280,
    bytes: 3_547_357,
    duration: 'PT43S',
    title: 'Claudia Zamberlan fala sobre gestão de clínicas',
    description:
      'Claudia Zamberlan, mentora e consultora de gestão para médicos, fala sobre o momento em que o crescimento da clínica passa a depender de estrutura, liderança e gestão.',
    captions: null, // TODO: arquivo .vtt (public/videos/claudia-apresentacao.pt-BR.vtt)
    burnedInCaptions: true,
    transcript: null, // TODO: transcrição do vídeo (SEO e acessibilidade)
    uploadDate: null, // TODO: data de publicação (ISO 8601)
  },
} as const satisfies Record<string, VideoAsset>;

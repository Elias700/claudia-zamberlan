import { IMAGE_CONFIG, IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';
import { IMAGE_WIDTHS, IMAGE_WIDTHS_BY_SRC } from '../data/media';

/**
 * Loader do NgOptimizedImage para as variantes estáticas geradas em public/images:
 * `ngSrc="images/claudia-terno-preto"` + largura → `/images/claudia-terno-preto-1080w.webp`.
 * Usa só larguras que existem para aquela imagem (IMAGE_WIDTHS_BY_SRC).
 */
export function staticWebpLoader({ src, width }: ImageLoaderConfig): string {
  const clean = src.replace(/^\//, '');
  const available = IMAGE_WIDTHS_BY_SRC[clean] ?? IMAGE_WIDTHS;
  const target = width ?? 1080;
  const chosen = available.find((w) => w >= target) ?? available[available.length - 1];
  return `/${clean}-${chosen}w.webp`;
}

export const IMAGE_PROVIDERS: Provider[] = [
  { provide: IMAGE_LOADER, useValue: staticWebpLoader },
  { provide: IMAGE_CONFIG, useValue: { breakpoints: [...IMAGE_WIDTHS], placeholderResolution: 30 } },
];

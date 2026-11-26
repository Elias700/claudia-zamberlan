import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { SITE } from '../data/site-content';

export interface PageSeo {
  /** Título completo da página (≤ ~60 caracteres). */
  title: string;
  /** 140–160 caracteres. */
  description: string;
  /** Caminho a partir da raiz, ex.: '/' ou '/politica-de-privacidade'. */
  path: string;
  /** Padrão: 'index, follow'. */
  robots?: string;
  ogType?: 'website' | 'article';
  /** Objetos schema.org para o @graph do JSON-LD (renderizado no SSR). */
  jsonLd?: readonly object[];
}

const JSON_LD_ID = 'seo-jsonld';

/**
 * SEO por página (AGENTS.md §8): title, description, canonical, robots, theme-color,
 * Open Graph, Twitter Card e JSON-LD.
 * Chamado no construtor das páginas → roda no servidor (prerender) e o HTML já sai completo.
 * No browser (hidratação/navegação) as tags são atualizadas no lugar, sem duplicar.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  absoluteUrl(path: string): string {
    const base = SITE.url.replace(/\/$/, '');
    return `${base}${path.startsWith('/') ? path : `/${path}`}`;
  }

  setPage(page: PageSeo): void {
    const url = this.absoluteUrl(page.path === '/' ? '/' : page.path);
    const image = this.absoluteUrl(SITE.ogImage);

    this.title.setTitle(page.title);
    this.setName('description', page.description);
    this.setName('robots', page.robots ?? 'index, follow, max-image-preview:large');
    this.setName('theme-color', SITE.themeColor);
    this.setName('author', 'Claudia Zamberlan');

    // Open Graph
    this.setProperty('og:type', page.ogType ?? 'website');
    this.setProperty('og:locale', SITE.locale);
    this.setProperty('og:site_name', SITE.name);
    this.setProperty('og:title', page.title);
    this.setProperty('og:description', page.description);
    this.setProperty('og:url', url);
    this.setProperty('og:image', image);
    this.setProperty('og:image:width', '1200');
    this.setProperty('og:image:height', '630');
    this.setProperty('og:image:type', 'image/jpeg');
    this.setProperty('og:image:alt', SITE.ogImageAlt);

    // Twitter / X
    this.setName('twitter:card', 'summary_large_image');
    this.setName('twitter:title', page.title);
    this.setName('twitter:description', page.description);
    this.setName('twitter:image', image);
    this.setName('twitter:image:alt', SITE.ogImageAlt);

    this.setCanonical(url);
    this.setJsonLd(page.jsonLd ?? []);
  }

  private setName(name: string, content: string): void {
    this.meta.updateTag({ name, content }, `name="${name}"`);
  }

  private setProperty(property: string, content: string): void {
    this.meta.updateTag({ property, content }, `property="${property}"`);
  }

  private setCanonical(url: string): void {
    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(graph: readonly object[]): void {
    const head = this.document.head;
    head.querySelector(`#${JSON_LD_ID}`)?.remove();
    if (!graph.length) return;
    const script = this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.setAttribute('type', 'application/ld+json');
    // Escapa "<" para que nenhum texto feche a tag <script> por engano.
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
      /</g,
      '\\u003c',
    );
    head.appendChild(script);
  }
}

/**
 * JSON-LD (schema.org) montado a partir dos dados reais (AGENTS.md §8).
 * Campos sem dado confirmado são OMITIDOS (nunca inventados): logo, sameAs, areaServed,
 * uploadDate etc. aparecem automaticamente quando forem preenchidos em site-content.ts / media.ts.
 * Sem AggregateRating/Review.
 */
import { BRAND, CONTACT, FAQ, POSITIONING, SERVICES, SITE } from '../data/site-content';
import { VIDEOS, VideoAsset } from '../data/media';

const abs = (path: string) => `${SITE.url.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;

const ID = {
  website: abs('/#website'),
  org: abs('/#organizacao'),
  person: abs('/#claudia-zamberlan'),
  faq: abs('/#faq'),
};

/** Remove chaves com valor vazio/nulo (para não publicar campos sem dado). */
function clean<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)),
  ) as Partial<T>;
}

function sameAs(): string[] {
  return ([CONTACT.instagram, CONTACT.linkedin] as string[]).filter((u) => u.length > 0);
}

export function websiteLd(): object {
  return {
    '@type': 'WebSite',
    '@id': ID.website,
    url: abs('/'),
    name: SITE.name,
    description: SITE.description,
    inLanguage: SITE.lang,
    publisher: { '@id': ID.org },
  };
}

export function personLd(): object {
  return clean({
    '@type': 'Person',
    '@id': ID.person,
    name: BRAND.personName,
    jobTitle: 'Mentora e consultora de gestão para médicos',
    description: `${POSITIONING.keyPhrases.join(' ')} ${POSITIONING.roles.join(' e ')}.`,
    image: abs('/images/claudia-terno-preto-1080w.webp'),
    url: abs('/#sobre'),
    knowsAbout: [
      'Gestão de clínicas',
      'Liderança médica',
      'Desenvolvimento de equipes',
      'Experiência do paciente',
      'Médico gestor',
    ],
    worksFor: { '@id': ID.org },
    sameAs: sameAs(),
  });
}

export function organizationLd(): object {
  return clean({
    '@type': 'ProfessionalService',
    '@id': ID.org,
    name: BRAND.company,
    alternateName: BRAND.personName,
    description: SITE.description,
    url: abs('/'),
    image: abs(SITE.ogImage),
    logo: BRAND.logoSrc ? abs(BRAND.logoSrc) : null, // TODO: logo
    founder: { '@id': ID.person },
    serviceType: SERVICES.map((s) => s.title), // TODO: confirmar serviços
    areaServed: CONTACT.serviceArea || null, // TODO: "Brasil" ou cidades
    email: CONTACT.email || null,
    knowsLanguage: 'pt-BR',
    slogan: POSITIONING.signatureText,
    sameAs: sameAs(),
  });
}

export function faqLd(): object {
  return {
    '@type': 'FAQPage',
    '@id': ID.faq,
    inLanguage: SITE.lang,
    mainEntity: FAQ.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function videoLd(video: VideoAsset): object {
  return clean({
    '@type': 'VideoObject',
    '@id': abs(`/#video-${video.id}`),
    name: video.title,
    description: video.description,
    thumbnailUrl: [abs(video.poster)],
    contentUrl: abs(video.src),
    // TODO: uploadDate é exigido pelo Google para resultados de vídeo — preencher em media.ts.
    uploadDate: video.uploadDate,
    duration: video.duration,
    inLanguage: SITE.lang,
    transcript: video.transcript,
    width: video.width,
    height: video.height,
    author: { '@id': ID.person },
  });
}

/** Grafo completo da home. */
export function homeJsonLd(): object[] {
  const contentVideos = Object.values(VIDEOS).filter((v) => v.kind === 'content');
  return [websiteLd(), organizationLd(), personLd(), faqLd(), ...contentVideos.map(videoLd)];
}

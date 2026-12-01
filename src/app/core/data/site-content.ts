/**
 * Fonte única de conteúdo e dados reais do site (AGENTS.md §6).
 *
 * Regra: nada de números, clientes, depoimentos, formação ou contatos inventados.
 * Tudo que ainda não foi confirmado pela Claudia está como '' / null e marcado com TODO.
 * Rode `grep -rn "TODO" src/app/core/data` para listar as pendências.
 */

// ─── WhatsApp (AGENTS.md §7) ────────────────────────────────────────────────
// Troque o número AQUI. Todos os botões do site usam este objeto via WhatsappService.
export const WHATSAPP = {
  number: '', // TODO: DDI + DDD + número, só dígitos. Ex.: '5571999999999'
  messages: {
    default:
      'Olá, Claudia! Vim pelo site e gostaria de conversar sobre a gestão da minha clínica.',
    mentoring: 'Olá, Claudia! Tenho interesse na mentoria para médicos.',
    consulting: 'Olá, Claudia! Gostaria de saber mais sobre a consultoria para clínicas.',
    speaking: 'Olá, Claudia! Gostaria de convidar você para uma palestra.',
  },
} as const;

export type WhatsappContext = keyof typeof WHATSAPP.messages;

// ─── Marca e site ───────────────────────────────────────────────────────────
export const BRAND = {
  personName: 'Claudia Zamberlan',
  displayName: 'Claudia Zamberlan · Gestão',
  // TODO: confirmar grafia oficial. A foto do Instagram mostra "Gestão Consciente"
  // (logo "CZ"); o briefing fala em "Doc.ELOS Gestão". Confirmar se são a mesma marca.
  company: 'Doc.ELOS Gestão',
  logoSrc: null as string | null, // TODO: arquivo do logo (SVG de preferência) em public/
} as const;

export const SITE = {
  // URL de produção atual (Vercel). TODO: trocar pelo domínio próprio quando houver
  // (e atualizar public/robots.txt e public/sitemap.xml).
  url: 'https://claudia-zamberlan.vercel.app',
  locale: 'pt_BR',
  lang: 'pt-BR',
  name: 'Claudia Zamberlan · Gestão',
  title: 'Claudia Zamberlan | Gestão e Liderança para Médicos e Clínicas',
  // 140–160 caracteres (a sugestão original tinha 175 e seria cortada nos buscadores).
  description:
    'Mentoria e consultoria para médicos e clínicas: liderança, gestão de equipe, organização e experiência do paciente. Palestras com Claudia Zamberlan.',
  ogImage: '/og-image.jpg',
  ogImageAlt: 'Claudia Zamberlan, mentora e consultora de gestão para médicos',
  themeColor: '#0e3b43',
} as const;

// ─── Contatos e redes ───────────────────────────────────────────────────────
export const CONTACT = {
  email: '', // TODO: e-mail de contato
  instagram: '', // TODO: URL completa do Instagram
  linkedin: '', // TODO: URL completa do LinkedIn
  city: '', // TODO: cidade-base
  serviceArea: '', // TODO: "Brasil", "online para todo o Brasil", ou lista de cidades/regiões
  formats: [] as string[], // TODO: ['online', 'presencial'] — confirmar
} as const;

// ─── Posicionamento (textos da própria Claudia) ─────────────────────────────
export const POSITIONING = {
  /** Os termos em caixa-alta são marca do discurso dela: preservar o destaque. */
  signature: {
    before: 'A força do',
    key1: 'MÉDICO',
    middle: 'a força da',
    key2: 'EQUIPE',
  },
  signatureText: 'A força do MÉDICO + a força da EQUIPE.',
  valuePromise: 'Uma clínica com resultados de forma estruturada.',
  roles: ['Mentora e consultora de médicos', 'Palestrante'],
  keyPhrases: [
    'Transformo médicos em líderes.',
    'Estruturo equipes e clínicas para gerar resultados.',
  ],
  heroEyebrow: 'Mentoria e consultoria para médicos e clínicas',
  heroH1: 'Mentoria e consultoria de gestão para médicos e clínicas',
  closing: 'Seu crescimento passa por estrutura, liderança e gestão. Vamos conversar?',
} as const;

/** Texto-base da Claudia (AGENTS.md §1). Usar com cortes e ajustes leves de ritmo. */
export const BASE_TEXT = {
  belief:
    'Durante muito tempo, muitos profissionais da saúde acreditaram que crescer uma clínica era apenas atender mais, trabalhar mais e resolver tudo sozinhos.',
  turn:
    'Mas chega um momento em que o problema deixa de ser falta de capacidade técnica. O problema passa a ser estrutura, liderança e gestão, e talvez essa seja uma das conversas mais importantes que precisamos ter dentro da área da saúde hoje.',
  vision:
    'A partir de agora, estarei mais conectada por aqui para compartilhar uma visão mais prática, estratégica e humana sobre o que realmente sustenta o crescimento de uma clínica: desenvolvimento de equipe, organização, liderança, experiência do paciente e a maturidade do médico como gestor.',
} as const;

/** Narrativa da seção "O problema" (derivada do texto-base). */
export const PROBLEM = {
  burdens: ['Atender mais.', 'Trabalhar mais.', 'Resolver tudo sozinho.'],
  turnLead: 'Mas chega um momento em que o problema deixa de ser capacidade técnica.',
  turnKey: 'O problema passa a ser estrutura, liderança e gestão.',
  turnPillars: ['Estrutura', 'Liderança', 'Gestão'],
} as const;

// ─── Pilares ────────────────────────────────────────────────────────────────
export interface Pillar {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly text: readonly string[];
  /** true enquanto o texto não for aprovado pela Claudia. */
  readonly needsReview: boolean;
}

// Títulos: do texto da Claudia. Frases: rascunho na voz dela.
// TODO: validar com a Claudia o texto de cada pilar (needsReview: true).
export const PILLARS: readonly Pillar[] = [
  {
    id: 'equipe',
    number: '01',
    title: 'Desenvolvimento de equipe',
    text: [
      'Uma clínica não cresce só pelas mãos do médico.',
      'Equipe que entende o porquê do que faz assume responsabilidade e para de depender de você para cada decisão.',
    ],
    needsReview: true,
  },
  {
    id: 'organizacao',
    number: '02',
    title: 'Organização',
    text: [
      'Processos claros tiram a clínica do improviso.',
      'Quando cada pessoa sabe o que fazer, como fazer e quando fazer, sobra energia para o que importa.',
    ],
    needsReview: true,
  },
  {
    id: 'lideranca',
    number: '03',
    title: 'Liderança',
    text: [
      'Liderar não é estar em todos os lugares ao mesmo tempo.',
      'É dar direção, acompanhar e desenvolver pessoas para que o trabalho aconteça mesmo quando você está no consultório.',
    ],
    needsReview: true,
  },
  {
    id: 'experiencia-do-paciente',
    number: '04',
    title: 'Experiência do paciente',
    text: [
      'O paciente percebe a clínica inteira, não só a consulta.',
      'Do primeiro contato ao pós-atendimento, cada ponto é parte do cuidado e da reputação.',
    ],
    needsReview: true,
  },
  {
    id: 'medico-gestor',
    number: '05',
    title: 'Maturidade do médico como gestor',
    text: [
      'Em algum momento, o médico precisa olhar para a clínica como um negócio que ele lidera.',
      'Essa mudança de postura é o que sustenta o crescimento no longo prazo.',
    ],
    needsReview: true,
  },
];

// ─── Sobre ──────────────────────────────────────────────────────────────────
export const ABOUT = {
  vision: 'Uma visão prática, estratégica e humana sobre o que realmente sustenta o crescimento de uma clínica.',
  // TODO: trajetória e formação da Claudia (o que pode ser dito). Não sugerir que ela é médica sem confirmação.
  career: null as string | null,
  education: null as string | null,
  speakerNote:
    'Também levo essa conversa para palcos de eventos da saúde, com o mesmo olhar prático sobre equipe, liderança e gestão.',
  /** Contadores só com números reais confirmados (AGENTS.md §6). */
  stats: [] as readonly { value: number; suffix?: string; label: string }[], // TODO: números reais, se houver
} as const;

// ─── Serviços ───────────────────────────────────────────────────────────────
export interface Service {
  readonly id: string;
  readonly title: string;
  readonly forWhom: string;
  readonly focus: readonly string[];
  readonly whatsapp: WhatsappContext;
  readonly ctaLabel: string;
  /** false = estrutura sugerida no AGENTS.md, ainda não confirmada pela Claudia. */
  readonly confirmed: boolean;
}

// TODO: confirmar quais serviços ela oferece de fato, formato (online/presencial) e duração.
export const SERVICES: readonly Service[] = [
  {
    id: 'mentoria',
    title: 'Mentoria para médicos',
    forWhom: 'Médicos donos ou sócios de clínicas e consultórios que querem assumir a liderança do negócio.',
    focus: ['Liderança', 'Maturidade do médico como gestor', 'Tomada de decisão'],
    whatsapp: 'mentoring',
    ctaLabel: 'Quero saber da mentoria',
    confirmed: false,
  },
  {
    id: 'consultoria',
    title: 'Consultoria para clínicas',
    forWhom: 'Clínicas que cresceram e precisam de estrutura para continuar crescendo sem caos.',
    focus: ['Estrutura e processos', 'Organização da rotina', 'Experiência do paciente'],
    whatsapp: 'consulting',
    ctaLabel: 'Quero saber da consultoria',
    confirmed: false,
  },
  {
    id: 'equipes',
    title: 'Desenvolvimento de equipes',
    forWhom: 'Equipes de recepção, atendimento e gestão que precisam trabalhar alinhadas.',
    focus: ['Treinamento', 'Alinhamento de papéis', 'Comunicação interna'],
    whatsapp: 'consulting',
    ctaLabel: 'Desenvolver minha equipe',
    confirmed: false,
  },
  {
    id: 'palestras',
    title: 'Palestras',
    forWhom: 'Congressos, sociedades médicas, hospitais e empresas da saúde.',
    focus: ['Liderança na saúde', 'Gestão de equipes', 'O médico como gestor'],
    whatsapp: 'speaking',
    ctaLabel: 'Convidar para uma palestra',
    confirmed: false,
  },
];

// ─── Método ─────────────────────────────────────────────────────────────────
// TODO: a Claudia tem um método com nome ou etapas definidas? Enquanto não houver,
// usar esta sequência genérica (methodConfirmed = false) e avisar no relatório.
export const METHOD = {
  confirmed: false,
  name: null as string | null,
  steps: [
    { number: '01', title: 'Conversa inicial', text: 'Entendo o momento da clínica e o que está travando o crescimento.' },
    { number: '02', title: 'Diagnóstico', text: 'Olho para equipe, processos, liderança e experiência do paciente.' },
    { number: '03', title: 'Plano estruturado', text: 'Definimos prioridades claras e o que muda primeiro.' },
    { number: '04', title: 'Acompanhamento', text: 'Acompanho a implementação junto com você e a equipe.' },
  ],
} as const;

// ─── Palestras ──────────────────────────────────────────────────────────────
export const SPEAKING = {
  topics: [] as readonly string[], // TODO: temas reais das palestras
  audiences: ['Congressos', 'Sociedades médicas', 'Hospitais', 'Empresas da saúde'],
  eventLogos: [] as readonly { name: string; src: string }[], // TODO: só com autorização
} as const;

// ─── Textos de seção (derivados do texto-base e do posicionamento) ──────────
export const SECTIONS = {
  manifesto: {
    after: 'Uma clínica com resultados de forma estruturada.',
  },
  pillars: {
    title: 'O que realmente sustenta o crescimento de uma clínica',
    intro: 'Cinco frentes que conectam a técnica do médico à força da equipe.',
  },
  about: {
    title: 'Prática, estratégica e humana',
    // TODO: validar com a Claudia (texto derivado do posicionamento e dos pilares).
    body: 'Meu trabalho é ajudar o médico a sair do lugar de quem resolve tudo sozinho e assumir o lugar de quem lidera: com equipe desenvolvida, clínica organizada e pacientes bem cuidados do primeiro contato ao pós-atendimento.',
    videoTitle: 'Em poucas palavras',
    // TODO: validar — descrição inferida das legendas visíveis do vídeo ("Se você é médico…", "o caos operacional…").
    videoText: 'Um recado da Claudia para médicos que sentem que a clínica cresceu, mas a estrutura não acompanhou.',
  },
  services: {
    title: 'Caminhos para estruturar a sua clínica',
    intro:
      'Da mentoria para médicos à consultoria para clínicas médicas: caminhos práticos para a gestão de clínicas e para a gestão de equipe na saúde.',
  },
  method: {
    title: 'Um passo de cada vez, com estrutura',
  },
  speaking: {
    title: 'Liderança e gestão na saúde, do consultório ao palco',
    text: 'Como palestrante da área da saúde, levo para congressos e eventos a conversa sobre o que sustenta o crescimento de uma clínica: equipe, organização, liderança, experiência do paciente e a maturidade do médico como gestor.',
    ctaNote: 'Para convidar a Claudia para uma palestra de gestão em saúde, fale direto pelo WhatsApp.',
    audiencesTitle: 'Para quem',
  },
  faq: {
    title: 'Antes de conversarmos',
  },
  contact: {
    formTitle: 'Prefere deixar seus dados?',
    formIntro: 'Preencha em menos de um minuto e a conversa já começa com o contexto da sua clínica.',
  },
} as const;

// ─── FAQ (também alimenta o JSON-LD FAQPage) ────────────────────────────────
export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
  /** true = resposta genérica até a Claudia confirmar os dados. */
  readonly needsReview: boolean;
}

// TODO: validar todas as respostas com a Claudia (voz dela, sem promessas de resultado).
export const FAQ: readonly FaqItem[] = [
  {
    id: 'para-quem',
    question: 'Para quem é a mentoria?',
    answer:
      'Para médicos donos ou sócios de clínicas e consultórios que perceberam que o crescimento passou a depender de estrutura, liderança e gestão, e não só de atender mais.',
    needsReview: true,
  },
  {
    id: 'clinica-grande',
    question: 'Preciso ter uma clínica grande?',
    answer:
      'Não. A estrutura importa desde cedo. Quanto antes a clínica organiza equipe e processos, mais fácil fica crescer sem depender de você para tudo.',
    needsReview: true,
  },
  {
    id: 'online-presencial',
    question: 'A consultoria é online ou presencial?',
    // TODO: confirmar formatos e regiões atendidas.
    answer:
      'O formato é combinado de acordo com o momento e a realidade de cada clínica. Na primeira conversa pelo WhatsApp a gente define o que faz mais sentido.',
    needsReview: true,
  },
  {
    id: 'duracao',
    question: 'Quanto tempo dura o acompanhamento?',
    // TODO: confirmar duração real.
    answer:
      'Depende dos objetivos e do ponto de partida da clínica. O tempo de acompanhamento é definido depois da conversa inicial e do diagnóstico.',
    needsReview: true,
  },
  {
    id: 'equipe',
    question: 'Você trabalha com a equipe também?',
    answer:
      'Sim. A força do médico precisa da força da equipe. O desenvolvimento da equipe é um dos pilares do trabalho, junto com organização, liderança e experiência do paciente.',
    needsReview: true,
  },
  {
    id: 'resultado',
    question: 'Existe uma fórmula pronta?',
    answer:
      'Não. Cada clínica tem a sua história, a sua equipe e o seu momento. O trabalho é construir estrutura a partir da realidade da sua clínica, de forma prática.',
    needsReview: true,
  },
  {
    id: 'palestra',
    question: 'Como contratar uma palestra?',
    answer:
      'Envie uma mensagem pelo WhatsApp com a data, o público e o formato do evento. A partir disso, alinhamos o tema e os detalhes.',
    needsReview: true,
  },
];

// ─── Formulário de contato ──────────────────────────────────────────────────
export const CONTACT_FORM = {
  // hint: resumo dos focos de cada serviço (SERVICES), exibido nas opções do select.
  interests: [
    { value: 'mentoria', label: 'Mentoria para médicos', hint: 'Liderança e o médico como gestor' },
    { value: 'consultoria', label: 'Consultoria para clínicas', hint: 'Estrutura, processos e experiência do paciente' },
    { value: 'equipe', label: 'Desenvolvimento de equipe', hint: 'Treinamento e alinhamento de papéis' },
    { value: 'palestra', label: 'Palestra', hint: 'Congressos, sociedades e empresas da saúde' },
  ],
} as const;

// ─── Navegação ──────────────────────────────────────────────────────────────
export const NAV_LINKS = [
  { id: 'o-problema', label: 'O problema' },
  { id: 'pilares', label: 'Pilares' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'como-trabalho', label: 'Como trabalho' },
  { id: 'palestras', label: 'Palestras' },
  { id: 'duvidas', label: 'Dúvidas' },
  { id: 'contato', label: 'Contato' },
] as const;

export const PRIVACY_ROUTE = '/politica-de-privacidade';

export const PRIVACY = {
  // TODO: texto-base da política de privacidade (LGPD), revisado juridicamente.
  text: null as string | null,
  formEndpoint: '', // TODO: endpoint do formulário de contato (ContactService)
} as const;

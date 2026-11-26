# AGENTS.md — Claudia Zamberlan · Doc.ELOS Gestão

Guia de trabalho para qualquer agente de IA (Claude, Codex, Cursor etc.) neste repositório. Leia este arquivo inteiro antes de qualquer alteração.

## 1. Visão geral do projeto

Landing page de Claudia Zamberlan, mentora e consultora de médicos, palestrante e fundadora da Doc.ELOS Gestão.

| Item | Valor |
|---|---|
| Nome de exibição | Claudia Zamberlan · Gestão |
| Marca / empresa | Doc.ELOS Gestão (confirmar a grafia oficial e se há logo em `public/`) |
| Posicionamento | "A força do MÉDICO + a força da EQUIPE." |
| Promessa de valor | "Uma clínica com resultados de forma estruturada." |
| Papéis | Mentora e consultora de médicos · Palestrante |
| Frases-chave | "Transformo médicos em líderes." · "Estruturo equipes e clínicas para gerar resultados." |
| Público | Médicos donos ou sócios de clínicas e consultórios, gestores de clínicas e organizadores de eventos da área da saúde (palestras) |
| Pilares (do texto dela) | Desenvolvimento de equipe · Organização · Liderança · Experiência do paciente · Maturidade do médico como gestor |
| Idioma | Português do Brasil (pt-BR) |
| Objetivo do site | Fazer o médico se reconhecer no problema ("não é falta de capacidade técnica, é estrutura, liderança e gestão"), posicionar a Claudia como autoridade prática e humana e converter em conversa de diagnóstico pelo WhatsApp (mentoria/consultoria) ou convite para palestra |
| Tom | Estratégico, prático e humano. Confiante e direto, de igual para igual com o médico, sem jargão de coach, sem promessas mirabolantes e sem "fórmula mágica" |

### Texto-base da Claudia (usar como fonte da narrativa)

> Durante muito tempo, muitos profissionais da saúde acreditaram que crescer uma clínica era apenas atender mais, trabalhar mais e resolver tudo sozinhos.
>
> Mas chega um momento em que o problema deixa de ser falta de capacidade técnica. O problema passa a ser estrutura, liderança e gestão, e talvez essa seja uma das conversas mais importantes que precisamos ter dentro da área da saúde hoje.
>
> A partir de agora, estarei mais conectada por aqui para compartilhar uma visão mais prática, estratégica e humana sobre o que realmente sustenta o crescimento de uma clínica: desenvolvimento de equipe, organização, liderança, experiência do paciente e a maturidade do médico como gestor.

Esse texto é da própria Claudia: pode ser usado (com cortes e ajustes leves de ritmo) no manifesto e nas seções. As palavras **MÉDICO** e **EQUIPE** em caixa-alta são marca registrada do discurso dela: preserve esse destaque.

### Conceito: "ELOS"

O nome Doc.ELOS sugere elos que se conectam: o médico e a equipe, a técnica e a gestão. A identidade visual e o movimento giram em torno disso:

- dois elementos que se aproximam e se encaixam (dois anéis/elos, ou "MÉDICO" + "EQUIPE" se unindo no scroll);
- linhas que conectam os blocos do site, desenhadas no scroll (`appDrawSvg`);
- o "+" de "A força do MÉDICO + a força da EQUIPE" como elemento gráfico recorrente.

O diferencial do projeto são as animações de scroll. Elas vêm do site de referência clonado em `src/clone`. Trate essa parte como prioridade número um, sem abrir mão de desempenho, acessibilidade e SEO. O movimento deve ser firme, fluido e elegante, transmitindo estrutura e organização.

## 2. Stack e convenções

- Angular (versão do `package.json`, não faça downgrade nem upgrade de versão maior sem pedir) com TypeScript em modo strict.
- Standalone components em tudo. Nada de NgModule.
- Signals (`signal`, `computed`, `input()`, `output()`) para estado e entradas. Use `inject()` em vez de injeção pelo construtor.
- Control flow nativo (`@if`, `@for`, `@defer`). Não use `*ngIf`/`*ngFor`.
- `ChangeDetectionStrategy.OnPush` em todos os componentes.
- SSR e prerender com `@angular/ssr` (se ainda não estiver instalado: `ng add @angular/ssr`) e prerender da rota `/`. Isso é obrigatório para o SEO.
- Estilos em SCSS, com design tokens em CSS custom properties (`src/styles/_tokens.scss`). Sem Bootstrap ou Tailwind, a não ser que o usuário peça.
- Imagens com `NgOptimizedImage` (`ngSrc`, `width`/`height` ou `fill`, `priority` só na imagem do hero), em WebP/AVIF e com `srcset` responsivo.
- Nomes de arquivos em kebab-case. Nomes de classes, variáveis e código em inglês. Todo o texto visível em português.
- Não adicione dependências sem justificar. Bibliotecas de animação são aceitas só se o clone já usar a mesma (ver seção 4). Para vídeo, use o `<video>` nativo, sem player externo pesado.

### Estrutura de pastas esperada

```
src/
├── app/
│   ├── core/
│   │   ├── animations/        # serviço e diretivas de scroll (port do clone)
│   │   ├── seo/               # SeoService, JSON-LD
│   │   ├── contact/           # whatsapp.service.ts
│   │   └── data/              # site-content.ts, media.ts (imagens e vídeos), testimonials.ts
│   ├── sections/              # hero, manifesto, pain, pillars, about, services, method, speaking, testimonials, faq, contact
│   ├── shared/                # header, footer, whatsapp-button, whatsapp-fab, smart-video, ícones
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
├── clone/                     # SOMENTE REFERÊNCIA, nunca entra no bundle
├── styles/                    # _tokens.scss, _typography.scss, _reset.scss, _mixins.scss
└── styles.scss
public/                        # fotos, vídeos, logo, favicon, og-image, robots.txt, sitemap.xml
docs/
└── clone-analysis.md          # gerado pelo agente na Fase 0
```

## 3. A pasta `src/clone` (referência)

`src/clone` tem a cópia de um site de referência baixado com o vibecloner. Regras:

- Só para estudo. Nunca importe, referencie ou empacote arquivos de `src/clone` no app. Garanta que ela fique fora do build:
  - em `tsconfig.app.json`: `"exclude": ["src/clone/**"]`;
  - não inclua `src/clone` em `assets` nem em `styles` no `angular.json`.
- Aproveite apenas o comportamento de movimento e de interação: timings, easings, sequências, padrões de scroll (pin, parallax, reveal, split text, máscara de imagem/vídeo, scrub, scroll horizontal, troca de cor de fundo, zoom, marquee, contadores, smooth scroll, loader, transições de menu e hovers).
- Não copie a identidade do site original: nenhum texto, imagem, logo, fonte licenciada, nome ou layout idêntico de marca.
- Antes de programar qualquer seção, gere `docs/clone-analysis.md` (ver PROMPT.md, Fase 0).
- Código minificado ou empacotado do clone deve ser reescrito em TypeScript limpo e tipado, sem colar blocos minificados.

## 4. Animações de scroll (prioridade máxima)

### Arquitetura

Centralize tudo em `src/app/core/animations/`:

- `scroll-animation.service.ts`: inicializa a biblioteca (ex.: GSAP + ScrollTrigger, Lenis), registra plugins, faz o refresh e expõe utilitários;
- diretivas reutilizáveis aplicadas no template, por exemplo `appReveal`, `appParallax`, `appSplitText`, `appPinSection`, `appImageMask`, `appVideoMask`, `appImageZoom`, `appHorizontalScroll`, `appBgShift`, `appMarquee`, `appCounter`, `appDrawSvg`, `appLinkMerge`. Cada padrão encontrado no clone vira uma diretiva configurável por `input()`.

Se o clone usar GSAP/ScrollTrigger/Lenis/Locomotive, use a mesma lib via npm (versão atual, licença compatível). Se usar animação própria com IntersectionObserver ou CSS, reimplemente da mesma forma, sem lib extra.

### Animação de assinatura: `appLinkMerge` ("os elos se unindo")

- MÉDICO e EQUIPE começam separados, em lados opostos da tela, e no scroll (scrub) se aproximam até se encontrar no centro, com o "+" se formando entre eles. Termina na frase completa: "A força do MÉDICO + a força da EQUIPE."
- Alternativa gráfica: dois anéis/elos em SVG que se aproximam e se entrelaçam (`stroke-dashoffset` + `transform`).
- Use no manifesto (logo após o hero) e numa versão menor na seção de contato.

### Linguagem de movimento

- Estrutura e organização: elementos entrando em grid, alinhados, com stagger preciso; linhas e conectores sendo desenhados entre blocos.
- Firme e fluido: durações de 0,7–1,1s, easings `power3.out`/`expo.out`, sem bounces nem efeitos elásticos.
- Narrativa: a seção da "dor" (atender mais, trabalhar mais, resolver tudo sozinho) pode usar um pin em que as frases se acumulam e depois "se reorganizam" quando aparece a virada ("o problema passa a ser estrutura, liderança e gestão").

### Vídeos

- Use as diretivas com vídeo também: `appVideoMask` (o vídeo se revela por máscara) e parallax ou zoom em vídeos decorativos.
- Pause os vídeos decorativos quando saírem da viewport (IntersectionObserver).

### Regras obrigatórias

- **Compatível com SSR:** nenhum acesso a `window`, `document` ou `gsap` no servidor. Inicialize com `afterNextRender()` ou proteja com `isPlatformBrowser()`.
- **Fora da zona do Angular:** rode loops e listeners de scroll dentro de `NgZone.runOutsideAngular()`.
- **Limpeza:** todo ScrollTrigger, timeline, observer, vídeo e instância do Lenis é destruído ou pausado no `DestroyRef.onDestroy` (use `gsap.context()` + `ctx.revert()`).
- **Conteúdo visível sem JS:** o estado inicial "escondido" só pode ser aplicado depois que o JS iniciar (ex.: classe `.js-anim` no `<html>`).
- **Loader/intro** (se houver no clone): ≤ 1,2s (pode ser os dois elos se encaixando), sem bloquear o LCP, uma vez por sessão.
- **`prefers-reduced-motion: reduce`:** desligue parallax, pin, scrub, zoom, marquee, desenho de SVG, smooth scroll e autoplay de vídeos decorativos (mostre o pôster).
- **Desempenho:** anime só `transform`, `opacity` e `clip-path`. Meta: 60 fps num celular intermediário. O público (médicos) acessa muito pelo celular, vindo do Instagram e do LinkedIn.
- **Sem CLS:** use `aspect-ratio` em imagens e vídeos.
- **Mobile:** simplifique abaixo de 768px (pins longos, scroll horizontal e parallax pesado viram reveals ou carrossel com swipe).
- **Âncoras e smooth scroll:** os links do menu rolam até a seção certa, compensando o header fixo, e o foco vai para a seção.
- Recalcule os gatilhos depois que imagens, vídeos (`loadedmetadata`) e fontes carregarem (`ScrollTrigger.refresh()`).

## 5. Design

- **Direção de arte:** consultoria premium da área da saúde, entre o corporativo e o editorial. Transmite estrutura, clareza e calor humano. Grid bem marcado, tipografia forte, muito respiro, fotos reais da Claudia (palestrando, em reuniões, com equipes) e vídeos de palco.
- **Paleta:** extraia do logo em `public/`, se houver. Sem logo, proponha algo que una autoridade e humanidade: um tom profundo (azul-petróleo, verde-escuro ou vinho) para autoridade, um neutro claro quente (off-white ou areia) para respiro e um destaque vivo (terracota, dourado ou coral) para o "+", CTAs e palavras em destaque. Evite o "azul hospitalar" genérico. Mostre ao usuário na Fase 0.
- **Tipografia:** títulos fortes e modernos (ex.: uma grotesca como Manrope ExtraBold, Sora ou General Sans, ou uma serifada contemporânea como Fraunces para contraste) e uma sans muito legível para o texto (ex.: Inter ou Manrope), com `font-display: swap` e fontes locais. MÉDICO e EQUIPE em caixa-alta e peso forte sempre que aparecerem no posicionamento.
- **Elementos gráficos:** o "+" e os elos como ícones e divisores; linhas finas conectando blocos; números grandes nas etapas.
- **Imagens:** use somente as de `public/`. Liste os arquivos antes de usar e escolha cada foto pela função. Nunca invente caminhos.
- **Responsividade total:** teste em 320, 375, 414, 768, 1024, 1280, 1440, 1920 e 2560px. Mobile-first. Áreas de toque com no mínimo 44×44px. Sem rolagem horizontal involuntária.

### Vídeos (`shared/smart-video`)

Haverá vídeos em `public/`. Na Fase 0, liste cada vídeo com duração, resolução, peso e se tem áudio relevante, e classifique-o:

- **Decorativo** (ambiente, b-roll de palco):
  - `autoplay muted loop playsinline`, sem controles, `aria-hidden="true"`;
  - `preload="none"` + `poster` obrigatório;
  - só carrega e toca quando entra na viewport;
  - pausa fora dela;
  - no celular e com `prefers-reduced-motion`, mostra só o pôster, a não ser que o arquivo seja leve (≤ 2–3 MB).
- **Conteúdo** (trecho de palestra, depoimento, apresentação da Claudia):
  - nunca autoplay com som;
  - pôster + botão de play grande e acessível;
  - controles nativos;
  - legendas (`<track kind="captions">`): se não houver arquivo `.vtt`, crie um TODO e avise;
  - transcrição curta opcional abaixo (bom para SEO e acessibilidade).
- **Otimização:** se os vídeos forem pesados, proponha versões comprimidas (H.264 MP4 e, opcionalmente, WebM), com até 1080p para conteúdo e 720p para decorativos, sem áudio nos decorativos, e um pôster em WebP extraído do próprio vídeo. Use ffmpeg se estiver disponível e nunca sobrescreva os originais (gere em `public/videos/optimized/` ou equivalente).
- O vídeo nunca pode ser o elemento de LCP: o hero usa uma imagem ou pôster com `priority`, e o vídeo entra depois.

## 6. Conteúdo e regras

- **Fonte da verdade:** os textos e frases da Claudia na seção 1. Desenvolva a partir deles, mantendo a voz dela (primeira pessoa, prática, humana).
- **Não invente números nem resultados:** nada de "+300 médicos mentorados", "clínicas que faturaram 3x", "20 anos de experiência", contagem de palestras ou de público sem dado real. Contadores animados só com números confirmados.
- **Não invente** depoimentos, logos de clientes, eventos, empresas atendidas, certificações nem formação. Depoimentos só com textos reais fornecidos pelo usuário (nome, cargo/especialidade e clínica só com autorização), com a flag `enabled` em `testimonials.ts`.
- **Promessas:** "Transformo médicos em líderes" e "Estruturo equipes e clínicas para gerar resultados" são o posicionamento dela e podem ser usados. Evite garantias concretas ("dobre seu faturamento em 90 dias", "resultado garantido").
- **Formação da Claudia:** não sugira que ela é médica (a menos que o usuário confirme) e não use títulos que ela não tenha.
- **Serviços:** a estrutura sugerida (confirmar na Fase 0) é:
  - Mentoria para médicos: liderança e maturidade do médico como gestor;
  - Consultoria para clínicas: estrutura, processos, organização, experiência do paciente;
  - Desenvolvimento e treinamento de equipes;
  - Palestras para eventos, congressos, sociedades e empresas da saúde.
- Formato (online/presencial), duração e cidades atendidas ficam como TODO. Sem preços, a menos que o usuário peça.

### Dados que não podem ser inventados

Nunca invente WhatsApp, e-mail, Instagram/LinkedIn, cidade-base, formação, trajetória, números, clientes, eventos, depoimentos, metodologia com nome próprio ou etapas de método que ela não tenha confirmado. Centralize tudo em `src/app/core/data/site-content.ts` com placeholders TODO. No fim de cada tarefa, liste os TODOs pendentes.

## 7. Botões de WhatsApp (obrigatório, mesmo sem número)

Botões de WhatsApp em:

- header;
- hero;
- fim das seções principais;
- seção de palestras (com mensagem própria);
- contato;
- rodapé;
- botão flutuante.

Centralize em `src/app/core/data/site-content.ts`:

```ts
export const WHATSAPP = {
  number: '', // TODO: DDI + DDD + número, só dígitos. Ex.: '5571999999999'
  messages: {
    default: 'Olá, Claudia! Vim pelo site e gostaria de conversar sobre a gestão da minha clínica.',
    mentoring: 'Olá, Claudia! Tenho interesse na mentoria para médicos.',
    consulting: 'Olá, Claudia! Gostaria de saber mais sobre a consultoria para clínicas.',
    speaking: 'Olá, Claudia! Gostaria de convidar você para uma palestra.',
  },
};
```

`core/contact/whatsapp.service.ts` gera os links a partir desse objeto:

- com número: `https://wa.me/<number>?text=<mensagem codificada>`;
- sem número: `https://wa.me/?text=<mensagem codificada>`, mais um `console.warn` em desenvolvimento.

Nenhum componente monta o link por conta própria.

Botões:

- `<a>` com `target="_blank" rel="noopener"`;
- `aria-label` claro ("Conversar com a Claudia pelo WhatsApp, abre em nova aba");
- ícone SVG inline + texto;
- área de toque ≥ 44×44px;
- `data-cta="whatsapp-<local>"` para medir cliques.

Botão flutuante: aparece depois do hero, entrada suave, sem pulsação agressiva, respeita `safe-area-inset-bottom` e não cobre outros CTAs.

## 8. SEO (obrigatório)

- `<html lang="pt-BR">`, um único `<h1>` (no hero) com os termos principais (ex.: visual "A força do MÉDICO + a força da EQUIPE." com o `<h1>` "Mentoria e consultoria de gestão para médicos e clínicas"), hierarquia de headings correta e HTML semântico.
- `SeoService` usando `Title` e `Meta`: title com até ~60 caracteres, meta description com 140–160, canonical, robots, theme-color.
  - Title sugerido: `Claudia Zamberlan | Gestão e Liderança para Médicos e Clínicas`.
  - Description sugerida: "Mentoria e consultoria para médicos e clínicas: liderança, gestão de equipe, organização e experiência do paciente. Claudia Zamberlan, Doc.ELOS Gestão. Palestras para a saúde."
- Open Graph e Twitter Card com `public/og-image.jpg` (1200×630) usando uma foto forte da Claudia.
- JSON-LD injetado no SSR:
  - `ProfessionalService` (Doc.ELOS Gestão) com nome, logo, imagem, `areaServed` (TODO: Brasil ou cidades), `serviceType` (mentoria, consultoria, treinamento de equipes, palestras), `founder` → Claudia e `sameAs` (redes, quando informadas);
  - `Person` (Claudia Zamberlan, `jobTitle`: "Mentora e consultora de gestão para médicos", `knowsAbout`: gestão de clínicas, liderança, desenvolvimento de equipes, experiência do paciente);
  - `VideoObject` para cada vídeo de conteúdo (nome, descrição, `thumbnailUrl`, `contentUrl`, `uploadDate` (TODO), `duration`);
  - `FAQPage` e `WebSite`.
  - Sem `AggregateRating`/`Review`.
- Palavras-chave naturais: "gestão de clínicas", "consultoria para clínicas médicas", "mentoria para médicos", "liderança médica", "médico gestor", "gestão de equipe na saúde", "experiência do paciente", "palestra gestão em saúde", "palestrante área da saúde". Sem repetição forçada.
- `public/robots.txt`, `public/sitemap.xml` (URL de produção ou TODO) e favicons completos (podem usar o "+" ou os elos).
- `alt` descritivo em todas as imagens de conteúdo e `alt=""` nas decorativas.
- Core Web Vitals: LCP < 2,5s, CLS < 0,1, INP < 200ms, mesmo com vídeos. Meta de Lighthouse ≥ 90 em Performance e ≥ 95 em Acessibilidade, Boas Práticas e SEO (mobile).

## 9. Acessibilidade e LGPD

- WCAG 2.2 AA: contraste ≥ 4.5:1, foco visível, navegação completa por teclado, link "Pular para o conteúdo".
- Vídeos de conteúdo com legendas, controles acessíveis e sem autoplay com som. Vídeos decorativos com `aria-hidden` e pausáveis (ou parados com `prefers-reduced-motion`).
- Menu mobile acessível (`aria-expanded`, `aria-controls`, trap de foco, fechar com Esc).
- Formulário (opcional, além do WhatsApp): nome, especialidade, nome da clínica, cidade, interesse (mentoria/consultoria/equipe/palestra), melhor contato e consentimento LGPD, com `<label>` visível e erros claros. Envio desacoplado num `ContactService` com TODO para o endpoint.
- Política de privacidade (página ou modal) com texto-base TODO.

## 10. Definição de pronto

Uma tarefa só está pronta quando:

- [ ] `npm run build` termina sem erros nem warnings novos;
- [ ] o HTML pré-renderizado contém todo o texto, as metatags e o JSON-LD;
- [ ] não há acesso a `window`/`document` no servidor;
- [ ] as animações (incluindo `appLinkMerge`) funcionam, são destruídas corretamente e respeitam `prefers-reduced-motion`;
- [ ] os vídeos seguem as regras da seção 5 (pôster, lazy, sem autoplay com som, legendas nos vídeos de conteúdo, pausa fora da viewport) e não prejudicam o LCP;
- [ ] todos os botões de WhatsApp funcionam (com e sem número) e usam o mesmo serviço;
- [ ] o layout foi verificado em todas as larguras da seção 5;
- [ ] nada de `src/clone` foi parar no bundle;
- [ ] o texto respeita a seção 6 (nada de números, clientes, depoimentos ou resultados inventados);
- [ ] a lista de TODOs de conteúdo pendente foi informada ao usuário.

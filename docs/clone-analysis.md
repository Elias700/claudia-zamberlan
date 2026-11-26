# Análise do clone, da mídia e proposta visual — Fase 0

> Gerado na Fase 0 (AGENTS.md §3). Referência: `src/clone` (mirror do vibecloner de um site imobiliário em Webflow).
> **Só o comportamento de movimento é reaproveitado.** Nenhum texto, imagem, fonte licenciada, logo ou layout de marca do original entra no projeto.

---

## 1. Stack de animação do clone

| Biblioteca | Versão | Onde | Uso no clone | Decisão para o projeto |
|---|---|---|---|---|
| **GSAP** (core) | 3.15 | `mirror/cdn.jsdelivr.net/npm/gsap@3.15/` | Todas as timelines, tweens e `gsap.matchMedia()` | ✅ `gsap` via npm (versão atual 3.x) |
| **ScrollTrigger** | 3.15 | idem | Reveals, scrub, pin por altura de seção, scroll horizontal, troca de tema | ✅ incluso no pacote `gsap` |
| **SplitText** | 3.15 | idem | Split de chars, words e lines com máscara (`mask: "lines"`) | ✅ incluso no pacote `gsap` (gratuito desde a 3.13) |
| **CustomEase** | 3.15 | idem | 7 easings próprios (ver §2) | ✅ incluso no pacote `gsap` |
| **Lenis** | 1.3.21 | `mirror/unpkg.com/lenis@1.3.21/` | Smooth scroll global, ligado ao ticker do GSAP | ✅ `lenis` via npm |
| Lottie | 5.12.2 | `mirror/cdn.jsdelivr.net/npm/lottie-web@5.12.2/` | Só o logo dos créditos da agência no rodapé | ❌ dispensável (≈250 KB). Os elos serão SVG + GSAP |
| Barba.js | — | `mirror/unpkg.com/@barba/core` | Transição entre páginas | ❌ o site é de página única |
| Swiper | — | `initCarousel` | Carrossel livre com momentum | ❌ trocado por scroll-snap nativo + GSAP (sem dependência) |
| jQuery + Webflow IX | 3.5.1 | runtime do Webflow | Infraestrutura do Webflow, sem animação própria (0 `data-w-id`) | ❌ |

O código de animação fica em **`mirror/assets.slater.app/slater/20164/60900.qo531e0.js`** (59 KB minificado, cerca de 3.000 linhas depois de formatado). O CSS só define `@keyframes spin`. Todo o movimento é feito em JS.

**Dependências novas na Fase 1 (justificativa):** `gsap` (com ScrollTrigger, SplitText e CustomEase) e `lenis`, as mesmas bibliotecas do clone (AGENTS.md §2 e §4). Nada além disso.

---

## 2. Constantes globais de movimento (o "DNA" do clone)

```ts
breakPoint  = 992      // px: abaixo disso vale o comportamento mobile
durS        = 0.4      // s: saídas/hides
durM        = 0.8      // s: hovers, menus, transições
durL        = 1.2      // s: reveals principais
stagger     = 0.1      // s
delayReveal = 0.3      // s: atraso padrão do primeiro reveal
```

| Nome | cubic-bezier | Uso |
|---|---|---|
| `Out` | `0.25, 1, 0.5, 1` | Reveals de texto e blocos (≈ `power3.out`) |
| `In` | `0.5, 0, 0.75, 0` | Hides e saídas |
| `InOut` | `0.75, 0, 0.25, 1` | Máscaras, slides, ícone + |
| `Ease` | `0.25, 0.1, 0.25, 1` | Snap e transições neutras |
| `Write` | `0.333, 0, 0.667, 1` | Desenho de traço |
| `diveIn` | `0.6, 0, 0, 1` | Saída do loader (mergulho) |
| `horScroll` | `0.25, 0, 0.75, 1` | Track do scroll horizontal |

**Lenis:** `duration 1.2`, `easing t => min(1, 1.001 − 2^(−10t))` (expo.out), `touchMultiplier 2`, integrado por `lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker.add(t => lenis.raf(t*1000))` + `lagSmoothing(0)`.

**Adaptações às regras do AGENTS.md §4:**
- `durL` de 1.2s fica um pouco acima da faixa de 0,7–1,1s. Proposta: usar **1.0s** como `durL` e manter `durM 0.8` / `durS 0.4`.
- O `elastic.out` do botão magnético contraria a regra "sem efeitos elásticos". Será trocado por `Out`.
- Tudo é envolvido em `gsap.matchMedia()` com `(prefers-reduced-motion: no-preference)`.

---

## 3. Inventário de animações e interações

Gatilho padrão dos reveals: `ScrollTrigger { start: "top bottom", once: true }` no wrapper (`[data-scroll-reveal="w"]`) ou no próprio elemento. O estado inicial é aplicado por JS (`"initial"`) e só depois o `visibility: visible` (o padrão "escondido só com JS" que o AGENTS.md exige).

| # | Animação | Função no clone | Gatilho | Duração / easing / stagger | Mobile (< 992px) |
|---|---|---|---|---|---|
| A1 | **Loader "arco"**: máscara arqueada (`--arch-w`, `--arch-y`) sobe e "mergulha", revelando o hero, que sai de `scale .75 → 1` | `animatePreloaederIntro` / `…Short` | Load. Versão longa na 1ª visita (`sessionStorage.hasVisited`), curta nas seguintes | ~4–5s (intro) / ~2,5s (curta). `InOut` → `diveIn`. Trava o scroll durante | Arco mais largo (40vw→50vw), hero de `scale 1.15` |
| A2 | **Texto "a"**: chars giram de `rotateX 90°` vindo de `x: 10rem` | `animateTextA` | Reveal | `durL`, `Out`, stagger `0.1` por char | Igual |
| A3 | **Título "h"**: chars sobem `yPercent 50` com `rotateY 90°` | `animateTextH` | Reveal | `durL`, `Out`, stagger `0.05` | Igual |
| A4 | **Parágrafo "p"**: linhas com máscara sobem `yPercent 110 → 0` | `animateTextP` (SplitText `mask: "lines"`) | Reveal | `durL`, `Out`, stagger `0.1` por linha | Igual |
| A5 | **Bloco "ctn"**: `opacity 0, y 3.33rem → 0` | `animateCtn` | Reveal | `durL`, `Out`, stagger `0.1` | `y: 11.54rem` (deslocamento maior) |
| A6 | **Linha "line"**: `clip-path inset(0 0 100% 0) → inset(0)` (desenha de cima para baixo) | `animateLine` | Reveal | `durL`, `Out`, stagger `0.1` | Igual |
| A7 | **Máscara "slide"**: `clip-path polygon` diagonal da direita para a esquerda + imagem interna de `scale 1.5, xPercent 25 → 1, 0` | `animateSlide` | Reveal / troca de slide | `durL`, `InOut` | Igual |
| A8 | **Parallax de imagem** (`img`, `img-in`, `img-out`) e **de bloco** (`ctn-up`, `ctn-down`) | `initAllParallax` | Scrub | `yPercent ±15/20/10`, `scrub 0.5`, `ease none` | Desligável por `data-mob="off"` |
| A9 | **Hero "transition flow"**: o conteúdo do hero sobe mais rápido que o fundo, e depois o fundo faz zoom `scale 1 → 2` | `initTranistionFlow` (`.hero-scroll-area`) | Pin por altura (área alta + sticky) com `scrub: true` | `Ease` + `In` | Sem o deslocamento, só o zoom |
| A10 | **Word-spacing scrub**: as palavras se afastam `0 → 10rem` | `.benefits-intro-w` | Scrub do topo à base | `none` | Igual |
| A11 | **Scale-in de seção**: o bloco vem de `opacity 0, scale .75`, com reveal de texto no `onEnter` e hide no `onLeaveBack` | `.loc-info-w`, `.footer-w` | `start: top 30%`, `scrub 0.5` | `none` | Igual |
| A12 | **Scroll horizontal em pin**: altura da área = largura do track, `x: −(scrollWidth − width)`. Reveals internos usam `containerAnimation` | `.loc-scroll-area` | Scrub `0.25`, `start 2.5% top`, `end 97.5% bottom` | `horScroll` | **Desligado**: vira scroll nativo |
| A13 | **Linhas de título em contra-movimento** dentro do horizontal: `xPercent` alternado `[-5, 25, -15] → [5, -25, 25]` | idem | Scrub | `none` | Desligado |
| A14 | **Revelação de traçado** (mapa): `clip-path inset(0 100% 0 0) → inset(0)` | `.img.loc-path` | Entrada no horizontal, `once` | `2 × durL`, `Out` | Vertical |
| A15 | **Zoom-out de fundo**: `scale 1.15 → 1` (`origin center bottom`) | `.loc-w` | Scrub `0.25` | `Ease` | Igual |
| A16 | **Zoom de grid + fade**: o grid vai de `scale 1 → 2` enquanto o wrapper some | `.amen-scroll-area` | Pin por altura, `scrub: true` | `In` | Igual |
| A17 | **Portal / abertura com clip-path**: dois painéis (L/R) com `polygon` abrem uma "janela" central, a cena faz `scale 1 → 1.84`, os elementos laterais saem `xPercent ±50` e o conteúdo central vai de `scale .75 → 1` | `.arch-scroll-area` | `start top bottom`, `end 200% top`, scrub | `none` → `InOut` | **Desligado** |
| A18 | **Footer em janela**: `clip-path inset(0) → inset(8% 22%)` + conteúdo `scale .75 → 1` | `.footer-w` + `[data-footer-clip]` | `top 30%`, scrub `0.5` | `none` | `inset(4% 32%)` |
| A19 | **Troca de tema do header**: o header passa para `theme_on-light/dark/color` conforme a seção que está atrás dele (`data-bg`) | `initThemeChange` | ScrollTrigger por seção, `start top top+=<centro do header>` | Troca de classe (transição em CSS) | Igual |
| A20 | **Snap de seções** (`[data-snap]`): depois de 40ms parado, o Lenis encaixa na seção com mais de 50% visível | `initSnapSections` | Scroll idle | `durL`, `Ease` | Desligado |
| A21 | **Barra de progresso de scroll** vertical com contador `00–100`, arrastável | `initScrollBar` | `onUpdate` global | — | Desligada |
| A22 | **Logo girando** em velocidade constante (30°/s) que acelera com a velocidade do scroll (Lenis `velocity`) | `initLogo` | Ticker + `lenis.on('scroll')` | Volta ao normal em `durL` | Igual |
| A23 | **Vídeo play/pause por viewport** | `initPlayPauseVideoScroll` | `top bottom` ↔ `bottom top` | — | Igual |
| A24 | **Hover de link**: chars saem (`rotateY −90`, `x .4em`) e um clone entra, com sublinhado `scaleX 1 → 0 → 1` | `initLinkHover` | `mouseenter`/`mouseleave` | `durM`, `Out`, stagger `0.025` | Sem hover |
| A25 | **Hover de item de menu**: troca de texto com chars sob máscara (`yPercent ±100`) e stagger proporcional à posição horizontal | `initNavItemHover` | hover | `durM`, `Ease` | — |
| A26 | **Botão magnético**: segue o cursor (`power4.out 1.6s`) e volta | `initMagneticEffect` | `mousemove` | 1.6s (retorno elástico, que **será trocado** por `Out`) | Desligado |
| A27 | **Botão circular**: o arco SVG cresce (`strokeDasharray 4% → 50%`) | `initBtnCircleHover` | hover | `durM`, `InOut` | — |
| A28 | **Ícone "+"**: gira `−90°` no hover; no acordeão abre em `−45°` (vira ×) | `initPins`, `initAccordion` | hover / click | `durM`, `Out`/`InOut` | Igual |
| A29 | **Pulso**: anéis expandem `1 → 1.6×` e somem, em loop | `initPins` (`data-pin-pulse`) | Contínuo | `durL`, `In`, stagger `0.2` | **Desligado** (sem pulsação agressiva) |
| A30 | **Card hover**: título, parágrafo e linha fazem reveal no hover e hide ao sair | `initCardParts` | hover | Mesmas funções A3/A4/A6 com delay 0 | Conteúdo sempre visível |
| A31 | **Acordeão**: `height 0 ↔ auto` + "+" girando + reveal de linhas, um aberto por vez, com `ScrollTrigger.refresh()` ao terminar | `initAccordion` | click | `durL`, `Out` | Igual |
| A32 | **Slider / tabs**: o slide sai com `slide hide`, o novo entra com máscara (A7) e depois título, texto e bloco em sequência | `initSlider`, `initTabs` | click | `durM` entre as fases | Igual |
| A33 | **Menu modal**: overlay `opacity`, ícone de 2 barras gira `±45° → ×`, header força o tema escuro, reveal A2/A3/A4/A5 dos itens, scroll travado | `initModalMenu` | click / Esc | `durL` entrada, `durM` saída | Igual |
| A34 | **Modal CTA**: o card entra com `scale 0, rotateX −90, yPercent −100, rotate −25 → 0` (perspectiva 1000) | `initModalCta` | click / Esc | `durL`, `Out` | Igual |
| A35 | **Bottom sheet** (mobile): `yPercent 125 → 0` | `initModalTip` | click | `durL`, `Out` | Só no mobile |
| A36 | **Floating tip** que segue o cursor | `initFloatingTips` | hover | `2 × durL`, `power3` | Desligado |
| A37 | **Lightbox** com contador `01/05`, barra de progresso e troca lateral `xPercent ±125` | `initLightbox` | click / setas / Esc | `durS` saída, `durM` entrada | Pinch-zoom |
| A38 | **Fit-text**: título escalado para ocupar 100% da largura | `fitText` | load/resize | — | Igual |
| A39 | **Banner de cookies** entra `yPercent 100 → 0` | `initCookies` | load + `delayReveal` | `durM`, `Out` | Igual |
| A40 | **Recalcular no resize**: `ScrollTrigger.refresh(true)` com debounce de 40ms, `--_100svh` fixado em px, `history.scrollRestoration = "manual"` | global | resize | — | — |

---

## 4. Mapeamento: animação do clone → seção nova → diretiva Angular

Diretivas em `src/app/core/animations/`, todas configuráveis por `input()`, criadas só no browser (`afterNextRender`), fora da zona, com `gsap.context()` + `revert()` no `DestroyRef`.

| Seção (Fase 2) | Animações do clone usadas | Diretivas | Mobile / reduced-motion |
|---|---|---|---|
| **Loader** (opcional) | A1 adaptado: em vez do arco, **dois elos se encaixam e formam o "+"**, depois `diveIn` revelando o hero | `LoaderComponent` (timeline própria) | ≤ 1,2s, 1× por sessão, sem travar o LCP (o hero já está renderizado por baixo). Com reduced-motion: não aparece |
| **Header fixo** | A19 (tema por seção), A25 (hover de nav), A33 (menu modal), A27 no CTA | `appBgShift` (lado do header: `data-bg`), `appHoverSwap`, `MenuComponent` | Menu com trap de foco, Esc e `aria-expanded` |
| **Hero** | A9 (conteúdo sobe + zoom do fundo), A3 no título visual, A4 nas frases, A5 nos CTAs, A7 na foto/pôster | `appSplitText` (modo `h`/`p`), `appReveal` (`ctn`), `appImageMask`, `appImageZoom` (scrub), `appVideoMask` (vídeo entra depois do LCP) | Sem pin: só zoom leve. Reduced-motion: estático |
| **Manifesto (assinatura)** | A16 (pin por altura + scrub), A10 (afastamento de palavras **invertido**: MÉDICO e EQUIPE vêm das bordas para o centro), A28 (o "+" gira e se forma), troca de fundo (A19) | **`appLinkMerge`**, `appPinSection`, `appBgShift` | < 768px: sem pin, sequência curta de reveal até a frase final. Reduced-motion: frase completa estática |
| **O problema (virada)** | A16/A17 (pin + scrub com fases), A2 nas frases "pesadas", A4 na virada, A6 nas linhas do grid | `appPinSection` + timeline própria `ProblemNarrativeComponent`, `appSplitText`, `appDrawSvg` | < 768px: reveals em sequência, sem pin |
| **5 pilares** | A12 (scroll horizontal em pin), A13 (título em contra-movimento), A14 (traço revelado = "elos" conectando os painéis), A5/A4 dentro dos painéis via `containerAnimation` | `appHorizontalScroll`, `appDrawSvg`, `appReveal` | < 992px: cards empilhados com reveal (como o clone faz) |
| **Sobre a Claudia** | A7 (máscara diagonal no retrato), A8 (parallax `img`), A4 no texto, contadores **só se houver números reais** | `appImageMask`, `appParallax`, `appSplitText`, `appCounter` (sem uso por enquanto) | Parallax desligado com reduced-motion |
| **Como posso ajudar** | A5 (stagger de cards), A30 (card hover), A28 ("+" gira para "×") | `appReveal`, `appCardHover` | Sem hover no toque: conteúdo sempre visível |
| **Como funciona (método)** | Pin com números grandes: A11 (scale-in) + A3 nos números + A6 na linha conectora | `appPinSection`, `appSplitText`, `appDrawSvg` | Lista vertical com reveal. **Etapas = TODO** |
| **Palestras** | A23 (vídeo play/pause), A7/A18 (vídeo revelado por máscara), A15 (zoom-out), marquee lento de fotos (inspirado em A22) | `appVideoMask`, `appImageZoom`, `appMarquee`, `SmartVideoComponent` | Marquee parado com reduced-motion; swipe nativo no mobile |
| **Depoimentos** | Só renderiza com `testimonials.enabled = true`. A32 (slider) | `appReveal` | — |
| **FAQ** | A31 (acordeão com "+" → ×) | `AccordionComponent` (`<button aria-expanded>` + região) | Altura animada desligada com reduced-motion |
| **Contato / CTA final** | A18 (janela com clip-path) + versão **compacta do `appLinkMerge`** | `appLinkMerge` (`variant="compact"`), `appImageMask` | — |
| **Footer** | A24 (hover de link), marquee opcional "A força do MÉDICO + a força da EQUIPE" | `appHoverSwap`, `appMarquee` | Marquee parado com reduced-motion |
| **Global** | Lenis (smooth scroll), A40 (refresh no resize, fontes e `loadedmetadata`), âncoras compensando o header | `ScrollAnimationService` | Lenis desligado com reduced-motion |

### Onde entra o `appLinkMerge` (a assinatura)

Ele combina três mecânicas do clone:
- **A16:** área alta + sticky + `scrub: true`;
- **A10 ao contrário:** em vez de afastar, aproxima;
- **A28:** o ícone "+" girando.

Timeline (scrub, progresso de 0 a 1):

1. `0 → 0.45`: **MÉDICO** vem de `xPercent −120` (esquerda) e **EQUIPE** de `+120` (direita), com A3 (chars em `rotateY`) no começo.
2. `0.35 → 0.6`: dois anéis SVG, um atrás de cada palavra, desenham o traço (`stroke-dashoffset`, easing `Write`) e se sobrepõem no centro (os "elos" se encaixando).
3. `0.55 → 0.75`: o **"+"** se forma no ponto de encontro: duas barras crescem com `scaleX`/`scaleY` e giram `−90° → 0°`, na cor de destaque.
4. `0.75 → 1`: aparecem "A força do" e "a força da" (A4, máscara de linha) e a frase termina em **"A força do MÉDICO + a força da EQUIPE."**. O fundo muda de areia para petróleo.

Usos:
- **Manifesto:** versão completa, com pin de 250vh no desktop e 150vh no tablet.
- **Contato:** variante `compact`, sem pin, scrub curto (`top 80%` → `center center`).

---

## 5. Inventário de mídia (`public/`)

### Imagens

| Arquivo | Formato real | Dimensões | Peso | O que mostra | Função proposta |
|---|---|---|---|---|---|
| `snapinsta-1795697587234.jpg` | JPEG | 1350×1687 | 177 KB | Claudia de terno branco, sentada, fundo cinza com diagonais. **Tem texto e logo gravados** ("Você faz reuniões… ou apenas comunica problemas?" + logo "CZ CLAUDIA ZAMBERLAN · GESTÃO CONSCIENTE") | ⚠️ Não serve como foto de seção por causa do texto gravado. Serve como **referência de marca** (ver perguntas). Só seria usada recortada à direita (retrato), se aprovado |
| `snapinsta-1795697684279.jpg` | **WebP** com extensão `.jpg` | 1440×1920 (3:4) | 51 KB | Claudia de blazer verde-claro, sentada, fundo cinza de estúdio | **Sobre a Claudia** (retrato com máscara + parallax) |
| `snapinsta-1795697714019.jpg` | **WebP** com extensão `.jpg` | 1440×1920 (3:4) | 39 KB | Claudia de terno preto, em pé, fundo cinza | **Hero** (`priority`, LCP) e **og-image** (recorte 1200×630) |

Na Fase 1, renomear as cópias com nomes descritivos e a extensão correta (`claudia-retrato-terno-preto.webp`…), gerar AVIF/WebP em 480/768/1080/1440 e **manter os originais**.

Faltam fotos de **palestra/palco, reuniões e equipes**, de que a direção de arte (AGENTS.md §5) depende.

### Vídeos

| Arquivo | Duração | Resolução | Peso | Codec | Áudio | Conteúdo | Classificação |
|---|---|---|---|---|---|---|---|
| `AQNNnXfg…DJUjw.mp4` | 43,3s | 720×1280 (9:16 vertical), 30 fps | 5,0 MB (≈950 kbps) | H.264 + AAC estéreo 44,1 kHz, `moov` no início (faststart ✅) | **Sim, relevante**: fala contínua (média −16,6 dB, sem silêncios > 1s) | Claudia falando para a câmera num escritório. Legendas **gravadas na imagem** ("eu ajudo médicos a…", "o caos operacional e…") | **Conteúdo** |

- **Onde usar:** seção **Sobre a Claudia** (apresentação), como `smart-video` de conteúdo: pôster + botão de play, controles nativos, sem autoplay. Formato vertical, ao lado do texto no desktop e em largura total (máx. 420px) no mobile.
- **Compressão:** opcional. 5 MB para 43s em 720p já é razoável e o vídeo só carrega no play (`preload="none"`). Proposta: gerar `optimized/claudia-apresentacao-720p.mp4` (CRF 26, AAC 96k, ≈3 MB) + pôster WebP de um frame com a Claudia de frente (~t=1s).
- **Legendas:** as legendas gravadas atendem parcialmente (open captions). Ainda falta um **`.vtt` ou transcrição** para leitor de tela e SEO, e eu **não consigo transcrever o áudio aqui** (TODO: transcrição fornecida pelo cliente ou gerada por ferramenta).
- **SEO:** entra no JSON-LD `VideoObject` (`uploadDate` = TODO).
- **Não há vídeo decorativo (b-roll de palco).** As seções **Hero** e **Palestras** ficam com imagem até chegar material. O `appVideoMask` fica pronto para quando houver.

### Ferramentas

`ffmpeg` e Python não estão instalados no sistema. A análise usou `ffmpeg-static`/`ffprobe-static` instalados **só no scratchpad da sessão**, fora do projeto. Para a otimização da Fase 1 dá para usar o mesmo binário, sem adicioná-lo ao `package.json`.

---

## 6. Proposta de paleta e tipografia

Não há logo da **Doc.ELOS** em `public/`. O único logo visível é o "CZ · Gestão Consciente", em preto, gravado na foto 1. Paleta proposta a partir das fotos (estúdio cinza, ternos preto/branco, correntes de elos dourados/prateados):

| Token | Hex | Papel |
|---|---|---|
| `--color-petrol` | `#0E3B43` | Autoridade: fundo das seções escuras (manifesto, contato) e títulos sobre claro |
| `--color-ink` | `#16211F` | Texto principal |
| `--color-sand` | `#F4EFE6` | Respiro: fundo base |
| `--color-stone` | `#E4DBCD` | Fundo secundário, cards e divisores |
| `--color-terracotta` | `#B5482B` | Destaque: o "+", CTAs, MÉDICO/EQUIPE em destaque |
| `--color-terracotta-light` | `#E07A55` | "+" e destaques **sobre o petróleo** (só texto grande ou gráfico) |
| `--color-gold` | `#C6A266` | Linhas finas e elos (só decorativo) |

Contraste WCAG (calculado):

| Combinação | Razão | Uso permitido |
|---|---|---|
| ink sobre sand | 14,42 | ✅ AA/AAA |
| petrol sobre sand / sand sobre petrol | 10,63 | ✅ AA/AAA |
| branco sobre terracotta (botão) | 5,35 | ✅ AA |
| terracotta sobre sand | 4,67 | ✅ AA texto normal |
| gold sobre petrol | 5,08 | ✅ AA |
| terracotta-light sobre petrol | 4,11 | ⚠️ só texto ≥ 24px ou gráfico |
| terracotta sobre stone | 3,90 | ⚠️ só texto grande ou gráfico |

**Tipografia** (as duas são OFL, auto-hospedadas em `woff2` com `font-display: swap` e subset latin):
- **Fraunces** (variável, serifada contemporânea): títulos editoriais e itálicos de destaque. Conversa com o itálico serifado que a Claudia já usa no Instagram, e faz o papel que a serifa display tem no clone, sem copiar a fonte licenciada dele.
- **Manrope** (variável): texto, UI, eyebrows, e **MÉDICO** / **EQUIPE** em ExtraBold caixa-alta com tracking positivo.
- Escala fluida com `clamp()`: display `clamp(2.75rem, 7vw + 1rem, 8rem)`, h2 `clamp(2rem, 4vw + 1rem, 4.5rem)`, corpo `clamp(1rem, .2vw + .95rem, 1.125rem)`.

---

## 7. Diferenças de configuração a resolver na Fase 1

- **Tailwind** está instalado (`tailwindcss`, `@tailwindcss/postcss`, `.postcssrc.json`) e o AGENTS.md pede para não usar. Proposta: remover.
- `src/styles.css` → migrar para `styles.scss` + `src/styles/_tokens.scss` etc.
- `@angular/ssr` não está instalado: `ng add @angular/ssr` + prerender de `/`.
- `src/clone/**` já está fora do `tsconfig.app.json` e não aparece em `assets`/`styles` do `angular.json` ✅.

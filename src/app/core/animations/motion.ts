/**
 * "DNA" de movimento portado do clone (docs/clone-analysis.md §2), ajustado ao AGENTS.md §4:
 * durL 1.2 → 1.0s e nenhum easing elástico.
 */
export const MOTION = {
  durS: 0.4,
  durM: 0.8,
  durL: 1,
  stagger: 0.1,
  delayReveal: 0.3,
  /** breakPoint do clone: abaixo disso, comportamento "mobile" do clone (pins horizontais etc.). */
  breakpointLg: 992,
  /** AGENTS.md §4: abaixo de 768px pins longos viram reveals. */
  breakpointMd: 768,
} as const;

/** CustomEase do clone (cubic-bezier). Mesmas curvas de --ease-* em _tokens.scss. */
export const EASES = {
  out: '0.25,1,0.5,1',
  in: '0.5,0,0.75,0',
  inOut: '0.75,0,0.25,1',
  base: '0.25,0.1,0.25,1',
  write: '0.333,0,0.667,1',
  diveIn: '0.6,0,0,1',
  horScroll: '0.25,0,0.75,1',
} as const;

export type EaseName = keyof typeof EASES;

/** Nome registrado no CustomEase (prefixo evita colisão com eases nativos do GSAP). */
export const ease = (name: EaseName): string => `cz-${name}`;

export const MEDIA = {
  reducedMotion: '(prefers-reduced-motion: reduce)',
  motionOk: '(prefers-reduced-motion: no-preference)',
  mobile: `(max-width: ${MOTION.breakpointMd - 0.02}px)`,
  fromMd: `(min-width: ${MOTION.breakpointMd}px)`,
  fromLg: `(min-width: ${MOTION.breakpointLg}px)`,
  finePointer: '(hover: hover) and (pointer: fine)',
} as const;

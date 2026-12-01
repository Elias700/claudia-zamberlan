import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent, IconName } from '../icon/icon.component';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly hint?: string;
}

/**
 * Select com lista de opções estilizada (o <option> nativo não aceita estilo de verdade).
 * Padrão ARIA "select-only combobox" (WAI-ARIA APG):
 * - botão role="combobox" + lista role="listbox" com aria-activedescendant;
 * - teclado: ↓/↑/Enter/Espaço abrem; ↓/↑/Home/End navegam; Enter/Espaço escolhem;
 *   Esc fecha; Tab escolhe a opção ativa e segue; letras fazem busca pela inicial.
 * Integra com Reactive Forms via ControlValueAccessor.
 */
@Component({
  selector: 'app-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectComponent), multi: true }],
  host: {
    class: 'select',
    '[class.is-open]': 'open()',
    '[class.is-filled]': 'selected() !== null',
    '[class.is-invalid]': 'invalid()',
    '(document:pointerdown)': 'onDocumentPointer($event)',
  },
  template: `
    <button
      #trigger
      type="button"
      class="select__trigger"
      role="combobox"
      [id]="inputId()"
      aria-haspopup="listbox"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="listId()"
      [attr.aria-activedescendant]="open() && active() >= 0 ? optionId(active()) : null"
      [attr.aria-invalid]="invalid()"
      [attr.aria-describedby]="describedBy()"
      [attr.aria-required]="required() || null"
      [disabled]="disabled()"
      (click)="toggle()"
      (keydown)="onKeydown($event)"
      (blur)="onBlur()"
    >
      @if (icon(); as name) {
        <app-icon [name]="name" class="select__lead" />
      }
      <span class="select__value" [class.is-placeholder]="selected() === null">
        {{ selected()?.label ?? placeholder() }}
      </span>
      <app-icon name="chevron-down" class="select__chevron" />
    </button>

    <ul
      class="select__list"
      role="listbox"
      [id]="listId()"
      [attr.aria-labelledby]="labelId()"
      tabindex="-1"
      data-lenis-prevent
    >
      @for (opt of options(); track opt.value; let i = $index) {
        <li
          role="option"
          class="select__option"
          [id]="optionId(i)"
          [attr.aria-selected]="opt.value === value()"
          [class.is-active]="i === active()"
          (pointerenter)="active.set(i)"
          (pointerdown)="$event.preventDefault()"
          (click)="choose(i)"
        >
          <span class="select__mark" aria-hidden="true"><app-icon name="check" /></span>
          <span class="select__text">
            <span class="select__label">{{ opt.label }}</span>
            @if (opt.hint) {
              <span class="select__hint">{{ opt.hint }}</span>
            }
          </span>
        </li>
      }
    </ul>
  `,
  styleUrl: './select.component.scss',
})
export class SelectComponent implements ControlValueAccessor {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  readonly options = input.required<readonly SelectOption[]>();
  /** id do botão (o <label for> aponta para ele). */
  readonly inputId = input.required<string>();
  /** id do <label> visível, para nomear a lista. */
  readonly labelId = input.required<string>();
  readonly placeholder = input('Selecione');
  readonly icon = input<IconName | null>(null);
  readonly invalid = input(false);
  readonly required = input(false);
  readonly describedBy = input<string | null>(null);

  protected readonly value = signal<string>('');
  protected readonly open = signal(false);
  protected readonly active = signal(-1);
  protected readonly disabled = signal(false);
  protected readonly selected = computed(() => this.options().find((o) => o.value === this.value()) ?? null);
  protected readonly listId = computed(() => `${this.inputId()}-list`);

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};
  private typeahead = '';
  private typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  protected optionId(i: number): string {
    return `${this.inputId()}-opt-${i}`;
  }

  // ── ControlValueAccessor ───────────────────────────────
  writeValue(v: string | null): void {
    this.value.set(v ?? '');
  }
  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(d: boolean): void {
    this.disabled.set(d);
  }

  // ── Abrir / fechar / escolher ──────────────────────────
  protected toggle(): void {
    if (this.open()) this.close();
    else this.show();
  }

  private show(at?: number): void {
    const current = this.options().findIndex((o) => o.value === this.value());
    this.active.set(at ?? Math.max(0, current));
    this.open.set(true);
    queueMicrotask(() => this.scrollActiveIntoView());
  }

  private close(focusTrigger = false): void {
    if (!this.open()) return;
    this.open.set(false);
    this.onTouched();
    if (focusTrigger) this.trigger().nativeElement.focus();
  }

  protected choose(i: number): void {
    const opt = this.options()[i];
    if (!opt) return;
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.close(true);
  }

  protected onBlur(): void {
    // Clique numa opção não tira o foco (pointerdown com preventDefault); Tab fecha.
    if (!this.open()) this.onTouched();
  }

  protected onDocumentPointer(e: Event): void {
    if (this.open() && !this.host.contains(e.target as Node)) this.close();
  }

  // ── Teclado ────────────────────────────────────────────
  protected onKeydown(e: KeyboardEvent): void {
    const n = this.options().length;
    const isOpen = this.open();

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) this.show();
        else this.move(Math.min(n - 1, this.active() + 1));
        return;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) this.show();
        else this.move(Math.max(0, this.active() - 1));
        return;
      case 'Home':
        if (isOpen) {
          e.preventDefault();
          this.move(0);
        }
        return;
      case 'End':
        if (isOpen) {
          e.preventDefault();
          this.move(n - 1);
        }
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (isOpen) this.choose(this.active());
        else this.show();
        return;
      case 'Escape':
        if (isOpen) {
          e.preventDefault();
          e.stopPropagation();
          this.close(true);
        }
        return;
      case 'Tab':
        if (isOpen) {
          if (this.active() >= 0) {
            const opt = this.options()[this.active()];
            this.value.set(opt.value);
            this.onChange(opt.value);
          }
          this.close();
        }
        return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      this.findByTyping(e.key);
    }
  }

  private move(i: number): void {
    this.active.set(i);
    this.scrollActiveIntoView();
  }

  private findByTyping(char: string): void {
    clearTimeout(this.typeaheadTimer);
    this.typeahead += char.toLocaleLowerCase('pt-BR');
    this.typeaheadTimer = setTimeout(() => (this.typeahead = ''), 600);
    const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
    const i = this.options().findIndex((o) => norm(o.label).startsWith(norm(this.typeahead)));
    if (i < 0) return;
    if (this.open()) this.move(i);
    else this.show(i);
  }

  private scrollActiveIntoView(): void {
    this.host.querySelector<HTMLElement>(`#${CSS.escape(this.optionId(this.active()))}`)?.scrollIntoView({ block: 'nearest' });
  }
}

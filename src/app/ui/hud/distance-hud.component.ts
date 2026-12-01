import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import {
  convertKmToUnit,
  convertUnitToKm,
  formatDistance,
  type DistanceUnit,
} from '../../core/math/unit-converter';

type HudUnit = Extract<DistanceUnit, 'km' | 'thousand_km' | 'earth_diameters'>;

interface UnitOption {
  readonly unit: HudUnit;
  readonly label: string;
  readonly fractionDigits: number;
}

const UNIT_OPTIONS: readonly UnitOption[] = [
  { unit: 'km', label: 'km', fractionDigits: 0 },
  { unit: 'thousand_km', label: 'tys. km', fractionDigits: 1 },
  { unit: 'earth_diameters', label: 'średnice Ziemi', fractionDigits: 2 },
];

@Component({
  selector: 'app-distance-hud',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top-bar">
      <p class="question">
        {{ questionPrompt() }}
      </p>
    </header>

    <section class="bottom-panel">
      <output class="readout" aria-live="off">{{ readout() }}</output>

      <div class="units" role="radiogroup" aria-label="Jednostka">
        @for (option of unitOptions; track option.unit) {
          <button
            type="button"
            role="radio"
            class="unit"
            [class.active]="option.unit === unit()"
            [attr.aria-checked]="option.unit === unit()"
            [disabled]="locked()"
            (click)="selectUnit(option.unit)"
          >
            {{ option.label }}
          </button>
        }
      </div>

      <div class="row">
        <input
          class="value-input"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          aria-label="Odległość"
          [value]="inputValue()"
          [disabled]="locked()"
          (focus)="startEditing()"
          (input)="onInput($event)"
          (blur)="stopEditing()"
          (keydown.enter)="blurTarget($event)"
        />
        <button type="button" class="submit" [disabled]="locked()" (click)="submit()">
          Sprawdź
        </button>
      </div>
    </section>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      pointer-events: none;
      color: #f2f5ff;
      font-family: system-ui, sans-serif;
      padding-top: env(safe-area-inset-top);
      padding-right: env(safe-area-inset-right);
      padding-bottom: env(safe-area-inset-bottom);
      padding-left: env(safe-area-inset-left);
    }
    .top-bar,
    .bottom-panel {
      pointer-events: auto;
      background: rgba(8, 12, 28, 0.72);
      backdrop-filter: blur(8px);
      padding: 0.75rem 1rem;
    }
    .top-bar {
      border-radius: 0 0 1rem 1rem;
    }
    .question {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 600;
      text-align: center;
    }
    .bottom-panel {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      border-radius: 1rem 1rem 0 0;
    }
    .readout {
      font-size: 1.6rem;
      font-weight: 700;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .units,
    .row {
      display: flex;
      gap: 0.5rem;
    }
    .unit {
      flex: 1;
      min-height: 44px;
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 0.6rem;
      background: transparent;
      color: inherit;
      font-size: 0.85rem;
    }
    .unit.active {
      background: #3d6bff;
      border-color: #3d6bff;
    }
    .value-input {
      flex: 1;
      min-width: 0;
      min-height: 44px;
      padding: 0 0.75rem;
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 0.6rem;
      background: rgba(255, 255, 255, 0.08);
      color: inherit;
      font-size: 1rem;
    }
    .submit {
      min-height: 44px;
      padding: 0 1.4rem;
      border: 0;
      border-radius: 0.6rem;
      background: #ffb020;
      color: #1a1200;
      font-size: 1rem;
      font-weight: 700;
    }
    button:disabled,
    input:disabled {
      opacity: 0.5;
    }
  `,
})
export class DistanceHudComponent {
  private readonly store = inject(QuizSessionStore);

  protected readonly unitOptions = UNIT_OPTIONS;

  private readonly editing = signal(false);
  private readonly draft = signal('');

  protected readonly unit = computed<HudUnit>(() => {
    const selected = this.store.selectedUnit();
    return UNIT_OPTIONS.some((o) => o.unit === selected) ? (selected as HudUnit) : 'km';
  });

  protected readonly questionPrompt = computed(() => this.store.currentQuestion()?.prompt ?? '');

  protected readonly locked = computed(() => this.store.phase() !== 'QUESTION');

  protected readonly readout = computed(() =>
    formatDistance(this.store.currentDistanceKm(), this.unit()),
  );

  protected readonly inputValue = computed(() => {
    if (this.editing()) {
      return this.draft();
    }
    const option = UNIT_OPTIONS.find((o) => o.unit === this.unit());
    const value = convertKmToUnit(this.store.currentDistanceKm(), this.unit());
    return String(Number(value.toFixed(option?.fractionDigits ?? 2))).replace('.', ',');
  });

  protected selectUnit(unit: HudUnit): void {
    this.store.setSelectedUnit(unit);
  }

  protected startEditing(): void {
    this.draft.set(this.inputValue());
    this.editing.set(true);
  }

  protected stopEditing(): void {
    this.editing.set(false);
  }

  protected onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.draft.set(raw);

    const parsed = Number(raw.trim().replace(/\s/g, '').replace(',', '.'));
    if (raw.trim() === '' || !Number.isFinite(parsed) || parsed < 0) {
      return;
    }
    this.store.setDistanceKm(convertUnitToKm(parsed, this.unit()));
  }

  protected blurTarget(event: Event): void {
    (event.target as HTMLInputElement).blur();
  }

  protected submit(): void {
    this.store.answer({
      kind: 'distance',
      km: this.store.currentDistanceKm(),
    });
  }
}

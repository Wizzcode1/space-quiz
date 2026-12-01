import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import {
  convertKmToUnit,
  convertUnitToKm,
  formatDistance,
  type DistanceUnit,
} from '../../core/math/unit-converter';

interface UnitOption {
  readonly unit: DistanceUnit;
  readonly label: string;
  readonly fractionDigits: number;
}

const ALL_UNIT_OPTIONS: Readonly<Record<DistanceUnit, UnitOption>> = {
  km: { unit: 'km', label: 'km', fractionDigits: 0 },
  thousand_km: { unit: 'thousand_km', label: 'tys. km', fractionDigits: 1 },
  earth_diameters: { unit: 'earth_diameters', label: 'średnice Ziemi', fractionDigits: 2 },
  million_km: { unit: 'million_km', label: 'mln km', fractionDigits: 2 },
  au: { unit: 'au', label: 'j.a.', fractionDigits: 3 },
  light_years: { unit: 'light_years', label: 'lś', fractionDigits: 3 },
};

const UNIT_GROUPS: Readonly<Record<DistanceUnit, readonly DistanceUnit[]>> = {
  km: ['km', 'thousand_km', 'earth_diameters'],
  thousand_km: ['km', 'thousand_km', 'earth_diameters'],
  earth_diameters: ['km', 'thousand_km', 'earth_diameters'],
  million_km: ['thousand_km', 'million_km', 'au'],
  au: ['million_km', 'au', 'light_years'],
  light_years: ['million_km', 'au', 'light_years'],
};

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
        @for (option of unitOptions(); track option.unit) {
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

  private readonly editing = signal(false);
  private readonly draft = signal('');

  protected readonly unitOptions = computed<readonly UnitOption[]>(() => {
    const question = this.store.currentQuestion();
    const defaultUnit: DistanceUnit = question?.kind === 'distance' ? question.defaultUnit : 'km';
    return UNIT_GROUPS[defaultUnit].map((unit) => ALL_UNIT_OPTIONS[unit]);
  });

  protected readonly unit = computed<DistanceUnit>(() => {
    const selected = this.store.selectedUnit();
    const options = this.unitOptions();
    return options.some((o) => o.unit === selected) ? selected : options[0].unit;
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
    const option = ALL_UNIT_OPTIONS[this.unit()];
    const value = convertKmToUnit(this.store.currentDistanceKm(), this.unit());
    return String(Number(value.toFixed(option.fractionDigits))).replace('.', ',');
  });

  protected selectUnit(unit: DistanceUnit): void {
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

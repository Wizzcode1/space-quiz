import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import {
  convertKmToUnit,
  convertUnitToKm,
  formatDistance,
  type DistanceUnit,
} from '../../core/math/unit-converter';
import { AnswerFeedback } from '../answer-feedback.service';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';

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
  imports: [FocusOnEnterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top-bar">
      <h1 class="question" tabindex="-1" appFocusOnEnter>
        {{ questionPrompt() }}
      </h1>
    </header>

    <section class="bottom-panel">
      <output class="readout" aria-live="off">{{ readout() }}</output>

      <fieldset class="units" [disabled]="locked()">
        <legend class="visually-hidden">Jednostka odległości</legend>
        @for (option of unitOptions(); track option.unit) {
          <label class="unit" [class.active]="option.unit === unit()">
            <input type="radio" name="distance-unit" [checked]="option.unit === unit()"
              (change)="selectUnit(option.unit)" />
            <span>{{ option.label }}</span>
          </label>
        }
      </fieldset>

      <form class="row" (submit)="$event.preventDefault(); submit()">
        <input
          class="value-input"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          aria-label="Odległość"
          [value]="inputValue()"
          [disabled]="locked()"
          [attr.aria-invalid]="invalidDraft() || null"
          (focus)="startEditing()"
          (input)="onInput($event)"
          (blur)="stopEditing()"
        />
        <button type="submit" class="submit" [disabled]="locked()">
          Sprawdź
        </button>
      </form>
    </section>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow-y: auto;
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
      background: #10162c;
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
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .units {
      min-inline-size: 0;
      margin: 0;
      padding: 0;
      border: 0;
    }
    .unit {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1 1 auto;
      gap: 0.35rem;
      min-height: 44px;
      padding: 0 0.45rem;
      border: 1px solid #8e9dc5;
      border-radius: 0.6rem;
      font-size: 0.85rem;
      cursor: pointer;
    }
    .unit input {
      flex: none;
      margin: 0;
      accent-color: #ffdc84;
    }
    .unit.active {
      background: #274cbe;
    }
    .value-input {
      flex: 1 1 7rem;
      min-width: min(100%, 7rem);
      box-sizing: border-box;
      min-height: 44px;
      padding: 0 0.75rem;
      border: 1px solid #8e9dc5;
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
  private readonly feedback = inject(AnswerFeedback);

  private readonly editing = signal(false);
  private readonly draft = signal('');
  protected readonly invalidDraft = signal(false);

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
    if (this.editing() || this.invalidDraft()) {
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
    const input = event.target as HTMLInputElement;
    const raw = input.value;
    this.draft.set(raw);

    const parsed = Number(raw.trim().replace(/\s/g, '').replace(',', '.'));
    const km = Number.isFinite(parsed) && parsed >= 0 ? convertUnitToKm(parsed, this.unit()) : NaN;
    const invalid = raw.trim() === '' || !Number.isFinite(km);
    this.invalidDraft.set(invalid);
    input.setCustomValidity(invalid ? 'Podaj poprawną, nieujemną odległość.' : '');
    if (invalid) {
      return;
    }
    this.store.setDistanceKm(km);
  }

  protected submit(): void {
    if (this.invalidDraft()) {
      return;
    }

    this.feedback.submit({
      kind: 'distance',
      km: this.store.currentDistanceKm(),
    });
  }
}

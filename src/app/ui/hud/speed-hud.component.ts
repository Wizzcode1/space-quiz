import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import {
  convertKmSToUnit,
  convertUnitToKmS,
  formatSpeed,
  type SpeedUnit,
} from '../../core/math/speed-converter';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { AnswerFeedback } from '../answer-feedback.service';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';

type HudSpeedUnit = Extract<SpeedUnit, 'km_h' | 'km_s' | 'percent_c'>;

interface UnitOption {
  readonly unit: HudSpeedUnit;
  readonly label: string;
  readonly fractionDigits: number;
}

const UNIT_OPTIONS: readonly UnitOption[] = [
  { unit: 'km_h', label: 'km/h', fractionDigits: 0 },
  { unit: 'km_s', label: 'km/s', fractionDigits: 2 },
  { unit: 'percent_c', label: '% c', fractionDigits: 4 },
];

@Component({
  selector: 'app-speed-hud',
  imports: [FocusOnEnterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top-bar">
      <h1 class="question" tabindex="-1" appFocusOnEnter>{{ questionPrompt() }}</h1>
    </header>

    <section class="bottom-panel">
      <output class="readout" aria-live="off">{{ readout() }}</output>
      <p class="compression">Kompresja czasu: {{ timeCompressionLabel() }}</p>

      <fieldset class="units" [disabled]="locked()">
        <legend class="visually-hidden">Jednostka prędkości</legend>
        @for (option of unitOptions; track option.unit) {
          <label class="unit" [class.active]="option.unit === unit()">
            <input type="radio" name="speed-unit" [checked]="option.unit === unit()"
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
          aria-label="Prędkość"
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
    .compression {
      margin: -0.25rem 0 0;
      color: #c8d5f5;
      font-size: 0.82rem;
      text-align: center;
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
export class SpeedHudComponent {
  private readonly store = inject(QuizSessionStore);
  private readonly feedback = inject(AnswerFeedback);
  private readonly editing = signal(false);
  private readonly draft = signal('');
  protected readonly invalidDraft = signal(false);

  protected readonly unitOptions = UNIT_OPTIONS;
  readonly timeCompressionLabel = input.required<string>();

  protected readonly unit = computed<HudSpeedUnit>(() => {
    const selected = this.store.selectedSpeedUnit();
    return UNIT_OPTIONS.some((option) => option.unit === selected)
      ? (selected as HudSpeedUnit)
      : 'km_s';
  });

  protected readonly questionPrompt = computed(() => this.store.currentQuestion()?.prompt ?? '');
  protected readonly locked = computed(() => this.store.phase() !== 'QUESTION');
  protected readonly readout = computed(() =>
    formatSpeed(this.store.currentSpeedKmS(), this.unit()),
  );

  protected readonly inputValue = computed(() => {
    if (this.editing() || this.invalidDraft()) {
      return this.draft();
    }

    const option = UNIT_OPTIONS.find((candidate) => candidate.unit === this.unit());
    const value = convertKmSToUnit(this.store.currentSpeedKmS(), this.unit());
    return String(Number(value.toFixed(option?.fractionDigits ?? 2))).replace('.', ',');
  });

  protected selectUnit(unit: HudSpeedUnit): void {
    this.store.setSelectedSpeedUnit(unit);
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
    const kmS = Number.isFinite(parsed) && parsed >= 0 ? convertUnitToKmS(parsed, this.unit()) : NaN;
    const invalid = raw.trim() === '' || !Number.isFinite(kmS);
    this.invalidDraft.set(invalid);
    input.setCustomValidity(invalid ? 'Podaj poprawną, nieujemną prędkość.' : '');
    if (invalid) {
      return;
    }
    this.store.setSpeedKmS(kmS);
  }

  protected submit(): void {
    if (this.invalidDraft()) {
      return;
    }

    this.feedback.submit({
      kind: 'speed',
      kmS: this.store.currentSpeedKmS(),
    });
  }
}

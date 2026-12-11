import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  DIFFICULTY_LEVELS,
  DIFFICULTY_NAMES,
  DIFFICULTY_SCORE_MULTIPLIERS,
  type DifficultyLevel,
} from '../../core/questions/question.model';

interface DifficultyInfo {
  readonly avatar: string;
  readonly label: string;
  readonly description: string;
}

interface DifficultyOption extends DifficultyInfo {
  readonly level: DifficultyLevel;
  readonly name: string;
  readonly multiplier: number;
}

const DIFFICULTY_INFO = {
  1: {
    avatar: 'images/avatars/kadet.png',
    label: 'Łatwy',
    description: 'Wyłącznie pytania wyboru i scenariusze. Bez szacowania liczb.',
  },
  2: {
    avatar: 'images/avatars/odkrywca.png',
    label: 'Średni',
    description: 'Głównie wybór i scenariusze, najwyżej jedno zadanie ze skalą lub prędkością.',
  },
  3: {
    avatar: 'images/avatars/ekspert.png',
    label: 'Trudny',
    description: 'Odległe rejony kosmosu i do dwóch zadań ze skalą lub prędkością.',
  },
  4: {
    avatar: 'images/avatars/astrofizyk.png',
    label: 'Ekstremalny',
    description:
      'Relatywistyka i zaawansowana astrofizyka oraz do dwóch zadań ze skalą lub prędkością.',
  },
} as const satisfies Readonly<Record<DifficultyLevel, DifficultyInfo>>;

const DIFFICULTY_OPTIONS: readonly DifficultyOption[] = DIFFICULTY_LEVELS.map((level) => ({
  level,
  name: DIFFICULTY_NAMES[level],
  multiplier: DIFFICULTY_SCORE_MULTIPLIERS[level],
  ...DIFFICULTY_INFO[level],
}));

@Component({
  selector: 'app-difficulty-selector',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './difficulty-selector.component.html',
  styleUrl: './difficulty-selector.component.scss',
})
export class DifficultySelectorComponent {
  readonly selected = input.required<DifficultyLevel>();
  readonly selectedChange = output<DifficultyLevel>();

  protected readonly options = DIFFICULTY_OPTIONS;
  protected readonly meter: readonly number[] = DIFFICULTY_LEVELS;
  protected readonly description = computed(
    () => DIFFICULTY_OPTIONS.find((option) => option.level === this.selected())?.description ?? '',
  );
}

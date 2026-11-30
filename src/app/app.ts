import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { D01 } from './core/data/questions/distance.data';
import { QuizSessionStore } from './core/state/quiz-session.store';
import { SpaceCanvasComponent } from './ui/canvas/space-canvas.component';
import { DistanceHudComponent } from './ui/hud/distance-hud.component';
import { RevealPanelComponent } from './ui/reveal/reveal-panel.component';

@Component({
  imports: [SpaceCanvasComponent, DistanceHudComponent, RevealPanelComponent],
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly session = inject(QuizSessionStore);

  constructor() {
    this.session.startSession([D01]);
  }
}

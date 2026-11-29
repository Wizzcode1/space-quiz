import { ChangeDetectionStrategy, Component } from '@angular/core';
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
export class App {}

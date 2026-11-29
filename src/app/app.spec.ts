import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GameStore } from './core/state/game.store';
import { SpaceCanvasComponent } from './ui/canvas/space-canvas.component';

@Component({
  selector: 'app-space-canvas',
  template: '',
})
class SpaceCanvasStub {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .overrideComponent(App, {
        remove: { imports: [SpaceCanvasComponent] },
        add: { imports: [SpaceCanvasStub] },
      })
      .compileComponents();
  });

  it('renders the game and switches between guessing and reveal', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(GameStore);

    expect(compiled.querySelector('app-space-canvas')).toBeTruthy();
    expect(compiled.querySelector('app-distance-hud')?.textContent).toContain('Księżyc');
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();

    compiled.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('REVEAL');
    expect(compiled.querySelector('[role="dialog"]')?.textContent).toContain('Twój strzał');

    compiled.querySelector<HTMLButtonElement>('.again')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('GUESSING');
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
  });
});

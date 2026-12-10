import { TestBed } from '@angular/core/testing';
import { DifficultySelectorComponent } from './difficulty-selector.component';

describe('DifficultySelectorComponent', () => {
  it('marks the selected level and emits the chosen one', async () => {
    const fixture = TestBed.createComponent(DifficultySelectorComponent);
    const changed = vi.fn();
    fixture.componentInstance.selectedChange.subscribe(changed);
    fixture.componentRef.setInput('selected', 3);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const radios = Array.from(element.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
    expect(radios.map((radio) => radio.checked)).toEqual([false, false, true, false]);
    expect(element.querySelector('.description')?.textContent).toContain('Odległe rejony');

    radios[0].click();

    expect(changed).toHaveBeenCalledExactlyOnceWith(1);
  });
});

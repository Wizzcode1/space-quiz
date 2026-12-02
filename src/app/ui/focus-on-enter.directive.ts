import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';

@Directive({ selector: '[appFocusOnEnter]' })
export class FocusOnEnterDirective {
  constructor() {
    const { nativeElement } = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender({ write: () => nativeElement.focus() });
  }
}

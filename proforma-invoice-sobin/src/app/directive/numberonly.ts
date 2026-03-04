import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appNumberonly]',
})
export class Numberonly {
  constructor() {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === '-' || event.key === 'e' || event.key === '+') {
      event.preventDefault();
    }
  }
}

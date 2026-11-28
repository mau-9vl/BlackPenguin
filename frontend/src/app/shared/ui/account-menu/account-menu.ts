/* Adapted from Kokonut UI Account Menu v2 by Dorian Baffier (MIT).
 * https://github.com/kokonut-labs/kokonutui — Angular integration.
 */
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-account-menu',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './account-menu.html',
  styleUrl: './account-menu.scss',
})
export class AccountMenuComponent implements OnDestroy {
  @Input() name = '';
  @Input() email = '';
  @Input() initials = 'BP';
  @Input() role = '';
  @Input() company = '';
  @Output() signOut = new EventEmitter<void>();
  @ViewChild('trigger') trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('content') content?: ElementRef<HTMLElement>;
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly cdr = inject(ChangeDetectorRef);
  private timer?: ReturnType<typeof setTimeout>;
  private signedOut = false;
  private readonly openState = signal(false);
  private readonly instantState = signal(false);
  private readonly holdingState = signal(false);
  private readonly hintState = signal(false);
  get open(): boolean {
    return this.openState();
  }
  set open(value: boolean) {
    this.openState.set(value);
  }
  get instant(): boolean {
    return this.instantState();
  }
  set instant(value: boolean) {
    this.instantState.set(value);
  }
  get holding(): boolean {
    return this.holdingState();
  }
  set holding(value: boolean) {
    this.holdingState.set(value);
  }
  get holdHint(): boolean {
    return this.hintState();
  }
  set holdHint(value: boolean) {
    this.hintState.set(value);
  }

  toggle(event: MouseEvent): void {
    if (this.open) this.close();
    else this.show(event.detail === 0);
  }
  show(keyboard = false, last = false): void {
    this.instant = keyboard;
    this.open = true;
    this.holdHint = false;
    this.cdr.detectChanges();
    if (keyboard) {
      const items = this.items();
      (last ? items.at(-1) : items[0])?.focus();
    }
  }
  close(restoreFocus = false): void {
    this.cancelHold();
    this.open = false;
    if (restoreFocus) this.trigger?.nativeElement.focus();
  }
  triggerKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.show(true, event.key === 'ArrowUp');
  }
  panelKey(event: KeyboardEvent): void {
    const items = this.items();
    const current = this.host.nativeElement.ownerDocument.activeElement as HTMLElement;
    const index = items.indexOf(current);
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      (event.key === 'Home' ? items[0] : items.at(-1))?.focus();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const row = current.closest('[role="group"]');
      const siblings = row ? items.filter((item) => row.contains(item)) : [];
      if (siblings.length > 1) {
        event.preventDefault();
        siblings[
          (siblings.indexOf(current) + (event.key === 'ArrowRight' ? 1 : -1) + siblings.length) %
            siblings.length
        ]?.focus();
      }
    }
  }
  private items(): HTMLElement[] {
    return Array.from(
      this.content?.nativeElement.querySelectorAll<HTMLElement>('a[href], button') || [],
    ).filter((item) => !item.hasAttribute('disabled'));
  }
  startPointerHold(event: PointerEvent): void {
    if (event.button !== 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.startHold();
  }
  holdKey(event: KeyboardEvent): void {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) this.startHold();
  }
  releaseKey(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      this.cancelHold();
    }
  }
  startHold(): void {
    if (this.timer !== undefined || this.signedOut) return;
    this.holding = true;
    this.holdHint = false;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.signedOut = true;
      this.holding = false;
      this.close();
      this.signOut.emit();
      this.cdr.markForCheck();
    }, 1200);
  }
  cancelHold(): void {
    if (this.timer !== undefined) {
      clearTimeout(this.timer);
      this.timer = undefined;
      this.holdHint = true;
    }
    this.holding = false;
  }
  @HostListener('window:blur')
  windowBlur(): void {
    this.cancelHold();
  }

  @HostListener('document:pointerdown', ['$event'])
  outsideClick(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.close();
  }
  @HostListener('focusout', ['$event'])
  focusOut(event: FocusEvent): void {
    if (event.relatedTarget && !this.host.nativeElement.contains(event.relatedTarget as Node))
      this.close();
  }
  @HostListener('keydown.escape', ['$event'])
  escape(event: Event): void {
    if (!this.open) return;
    event.preventDefault();
    this.close(true);
  }
  ngOnDestroy(): void {
    this.cancelHold();
  }
}

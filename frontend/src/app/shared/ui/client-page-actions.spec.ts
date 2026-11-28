import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { ClientPageActions, ClientPageActionsDirective } from './client-page-actions';

@Component({
  standalone: true,
  imports: [CommonModule, ClientPageActionsDirective],
  template: `<div class="toolbar"><ng-container [ngTemplateOutlet]="actions.template()" /></div>
    <ng-template appClientActions
      ><button (click)="count = count + 1">Add {{ count }}</button></ng-template
    >`,
})
class ActionOwner {
  readonly actions = inject(ClientPageActions);
  count = 0;
}

describe('Shared client page actions', () => {
  it('keeps page bindings active in the shared toolbar and clears them on destruction', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { url: '/app/users' } }],
    });
    const fixture = TestBed.createComponent(ActionOwner);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.toolbar button');
    expect(button).toBeTruthy();
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.count).toBe(1);
    expect(button.textContent).toBe('Add 1');
    const actions = fixture.componentInstance.actions;
    fixture.destroy();
    expect(actions.template()).toBeNull();
  });
  it('keeps reused administrator page actions in their original location', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { url: '/admin/leads' } }],
    });
    const fixture = TestBed.createComponent(ActionOwner);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.toolbar button')).toBeNull();
    expect(fixture.nativeElement.querySelector('button')?.textContent).toBe('Add 0');
    fixture.destroy();
  });
});

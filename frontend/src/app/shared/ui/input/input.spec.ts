import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputComponent as Input } from './input';

describe('Input', () => {
  let component: Input;
  let fixture: ComponentFixture<Input>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Input],
    }).compileComponents();

    fixture = TestBed.createComponent(Input);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Input accessibility', () => {
  it('associates the visible label and validation message with the native field', () => {
    TestBed.configureTestingModule({ imports: [Input] });
    const fixture = TestBed.createComponent(Input);
    fixture.componentInstance.label = 'Work email';
    fixture.componentInstance.error = 'Enter a valid email';
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');
    expect(label.htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(
      fixture.nativeElement.querySelector('#' + input.getAttribute('aria-describedby'))
        ?.textContent,
    ).toContain('Enter a valid email');
  });
});

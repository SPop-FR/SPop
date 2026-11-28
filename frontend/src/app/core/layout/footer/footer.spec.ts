import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Footer } from './footer';

describe('Footer', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the current year', () => {
    const footer = fixture.nativeElement.querySelector('footer');

    expect(footer.textContent).toContain(
      `© ${component.currentYear} SPop`
    );
  });

  it('should display the application name', () => {
    const footer = fixture.nativeElement.querySelector('footer');

    expect(footer.textContent).toContain('SPop');
  });

  it('should display the organization name', () => {
    const footer = fixture.nativeElement.querySelector('footer');

    expect(footer.textContent).toContain('Secours Populaire');
  });
});
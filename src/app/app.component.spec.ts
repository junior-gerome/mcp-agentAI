import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should toggle and close sidebar', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.sideOpen()).toBeFalse();
    app.toggleSide();
    expect(app.sideOpen()).toBeTrue();
    app.closeSide();
    expect(app.sideOpen()).toBeFalse();
  });

  it('should filter modules and lessons by search query', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.filteredModules().length).toBe(10);

    app.searchQuery.set('OAuth');
    const filtered = app.filteredModules();
    expect(filtered.length).toBe(1);
    expect(filtered[0].lessons.length).toBe(1);
    expect(filtered[0].lessons[0].id).toBe('m5-l4');
  });

  it('should toggle between light and dark theme', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    app.theme.setTheme('light');
    expect(app.theme.theme()).toBe('light');
    app.theme.toggle();
    expect(app.theme.theme()).toBe('dark');
    app.theme.toggle();
    expect(app.theme.theme()).toBe('light');
  });
});

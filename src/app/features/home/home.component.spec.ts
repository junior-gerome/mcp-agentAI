import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';
import { ProgressService } from '../../core/services/progress.service';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;
  let prog: ProgressService;

  beforeEach(async () => {
    localStorage.removeItem('mcp-academy-v1');
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    prog = TestBed.inject(ProgressService);
    prog.reset();
    fixture.detectChanges();
  });

  it('should display 10 modules and 46 lessons', () => {
    expect(component.modules.length).toBe(10);
    expect(component.all.length).toBe(46);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Les modules');
  });

  it('should compute module progress percentage', () => {
    const firstMod = component.modules[0];
    expect(component.modPct(firstMod)).toBe(0);
    prog.markDone(firstMod.lessons[0].id);
    expect(component.modPct(firstMod)).toBeGreaterThan(0);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GlossaryComponent } from './glossary.component';

describe('GlossaryComponent', () => {
  let fixture: ComponentFixture<GlossaryComponent>;
  let component: GlossaryComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GlossaryComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(GlossaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should display all glossary terms initially', () => {
    expect(component.filtered().length).toBe(22);
  });

  it('should filter glossary terms by query', () => {
    component.query.set('OAuth');
    const results = component.filtered();
    expect(results.length).toBe(1);
    expect(results[0][0]).toContain('OAuth 2.1');
  });
});

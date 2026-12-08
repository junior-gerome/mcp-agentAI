import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { LessonComponent, tokenizeCode } from './lesson.component';

describe('LessonComponent', () => {
  let fixture: ComponentFixture<LessonComponent>;
  let component: LessonComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LessonComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ module: 'utiliser-mcp', slug: 'client-spring-ai' }))
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LessonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load the requested lesson and module', () => {
    expect(component.mod()?.id).toBe('m4');
    expect(component.les()?.id).toBe('m4-l2');
    expect(component.diagram()).toBeTruthy();
  });

  it('should tokenize Java/YAML code without innerHTML bypass', () => {
    const tokens = tokenizeCode('@Tool\npublic String hello() { return "<script>"; }');
    expect(tokens.some((t) => t.kind === 'annotation' && t.text === '@Tool')).toBeTrue();
    expect(tokens.some((t) => t.kind === 'keyword' && t.text === 'public')).toBeTrue();
    expect(tokens.some((t) => t.kind === 'string' && t.text === '"<script>"')).toBeTrue();
  });

  it('should toggle accordion sections and quiz mastery score', () => {
    expect(component.isCollapsed(1)).toBeFalse();
    component.toggleSection(1);
    expect(component.isCollapsed(1)).toBeTrue();

    expect(component.quizScore()).toBe(0);
    component.toggleQuizItem(0);
    expect(component.quizScore()).toBe(1);
  });
});

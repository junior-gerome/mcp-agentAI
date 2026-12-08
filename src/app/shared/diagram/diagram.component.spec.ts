import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiagramDef } from '../../core/models/course.model';
import { DiagramComponent } from './diagram.component';

const MOCK_DIAGRAM: DiagramDef = {
  title: 'Flux MCP Test',
  nodes: [
    ['U', 80, 160, 'User'],
    ['H', 260, 160, 'Host'],
    ['S', 460, 160, 'Server']
  ],
  steps: [
    ['U', 'H', 'Prompt', 'User sends prompt', 'hello'],
    ['H', 'S', 'Call', 'Host calls server', 'tools/call']
  ],
  note: 'Key takeaway',
  quiz: {
    q: 'Who calls the server?',
    opts: ['User', 'Host'],
    a: 1,
    exp: 'The Host calls the MCP server.'
  }
};

describe('DiagramComponent', () => {
  let fixture: ComponentFixture<DiagramComponent>;
  let component: DiagramComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiagramComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DiagramComponent);
    component = fixture.componentInstance;
  });

  it('should render fallback view when no diagram is provided and fallback is true', () => {
    fixture.componentRef.setInput('d', null);
    fixture.componentRef.setInput('fallback', true);
    fixture.componentRef.setInput('fallbackText', 'Step 1 -> Step 2');
    fixture.componentRef.setInput('fallbackNote', 'Summary note');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Vue synthétique du flux');
    expect(el.textContent).toContain('Step 1 -> Step 2');
  });

  it('should build nodeMap and unique links from diagram definition', () => {
    fixture.componentRef.setInput('d', MOCK_DIAGRAM);
    fixture.detectChanges();

    expect(Object.keys(component.nodeMap())).toEqual(['U', 'H', 'S']);
    expect(component.nodeMap()['S'].visual.kind).toBe('server');
    expect(component.nodeMap()['H'].visual.kind).toBe('orchestrator');
    expect(component.nodeMap()['U'].visual.kind).toBe('client');
    expect(component.nodeKind('LLM')).toBe('llm');
    expect(component.nodeKind('Base de données')).toBe('database');
    expect(component.nodeKind('Spring Security')).toBe('security');
    expect(component.links().length).toBe(2);
    expect(component.step()).toBe(-1);
    expect(component.progress()).toBe(0);
  });

  it('should step forward, backward, reset, and answer quiz', () => {
    fixture.componentRef.setInput('d', MOCK_DIAGRAM);
    fixture.detectChanges();

    component.showStep(0, false);
    expect(component.step()).toBe(0);
    expect(component.progress()).toBe(50);
    expect(component.isNodeActive('U')).toBeTrue();
    expect(component.isNodeActive('S')).toBeFalse();

    component.next();
    expect(component.step()).toBe(1);
    expect(component.progress()).toBe(100);

    component.prev();
    expect(component.step()).toBe(0);

    component.answer(1);
    expect(component.answered()).toBe(1);
    component.answer(0);
    expect(component.answered()).toBe(1);

    component.doReset();
    expect(component.step()).toBe(-1);
    expect(component.answered()).toBe(-1);
  });
});

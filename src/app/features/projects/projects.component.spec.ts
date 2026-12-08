import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectsComponent } from './projects.component';
import { ProgressService } from '../../core/services/progress.service';

describe('ProjectsComponent', () => {
  let fixture: ComponentFixture<ProjectsComponent>;
  let component: ProjectsComponent;
  let prog: ProgressService;

  beforeEach(async () => {
    localStorage.removeItem('mcp-academy-v1');
    await TestBed.configureTestingModule({
      imports: [ProjectsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    prog = TestBed.inject(ProgressService);
    prog.reset();
    fixture.detectChanges();
  });

  it('should render all 4 projects with starter steps and solution', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.course.projects.length).toBe(4);
    expect(el.textContent).toContain('Projet 1');
    expect(el.textContent).toContain('Guide pas à pas');
    expect(el.textContent).toContain('Voir le corrigé de référence');
  });

  it('should toggle project completion', () => {
    expect(component.doneCount()).toBe(0);
    component.toggleProject('p1');
    expect(component.doneCount()).toBe(1);
    expect(prog.isDone('p1')).toBeTrue();
  });
});

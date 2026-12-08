import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CourseService } from '../../core/services/course.service';
import { ProgressService } from '../../core/services/progress.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-head">
      <div>
        <div class="breadcrumb"><span>Parcours</span> › <span>Pratique</span></div>
        <h1>Projets pratiques fil rouge</h1>
        <p class="subtitle">Quatre projets progressifs avec arborescence, code de départ et corrigés détaillés sur le cas métier de la gestion scolaire.</p>
      </div>
      <div class="head-actions">
        <span class="pill">{{doneCount()}} / {{course.projects.length}} terminés</span>
      </div>
    </div>
    @for (p of course.projects; track p.id) {
      <div class="proj-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <span class="lvl">{{p.level}}</span>
          <button class="btn" [class.ok]="prog.isDone(p.id)" (click)="toggleProject(p.id)">
            {{prog.isDone(p.id) ? '✓ Projet terminé' : 'Marquer comme terminé'}}
          </button>
        </div>
        <h3>{{p.title}}</h3>
        <p>{{p.summary}}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 14px">
          @for (tech of p.stack; track tech) {
            <span class="pill">{{tech}}</span>
          }
        </div>
        <div class="proj-cols">
          <div><h4>Objectifs</h4><ul>@for (o of p.objectives; track $index) {<li>{{o}}</li>}</ul></div>
          <div><h4>Livrables attendus</h4><ul>@for (d of p.deliverables; track $index) {<li>{{d}}</li>}</ul></div>
        </div>
        <details style="margin-top:14px">
          <summary style="cursor:pointer;font-weight:700;color:var(--ac)">Guide pas à pas &amp; code de départ</summary>
          <div style="margin-top:12px">
            <h4 style="margin:0 0 8px;font-size:13px">Étapes de réalisation</h4>
            <ol style="margin:0 0 12px;padding-left:18px;font-size:13px">
              @for (s of p.steps; track $index) {
                <li style="margin:4px 0">{{s}}</li>
              }
            </ol>
            <h4 style="margin:0 0 6px;font-size:13px">Arborescence cible</h4>
            <pre class="code" style="margin-bottom:12px">{{p.structure}}</pre>
            <h4 style="margin:0 0 6px;font-size:13px">Code de départ</h4>
            <div class="code-wrap">
              <button class="copy-btn" (click)="copy(p.starterCode)">Copier</button>
              <pre class="code">{{p.starterCode}}</pre>
            </div>
          </div>
        </details>
        <details style="margin-top:10px">
          <summary style="cursor:pointer;font-weight:700;color:#16a34a">Voir le corrigé de référence</summary>
          <div class="code-wrap" style="margin-top:10px">
            <button class="copy-btn" (click)="copy(p.solution)">Copier</button>
            <pre class="code">{{p.solution}}</pre>
          </div>
        </details>
      </div>
    }
    <div class="card" style="padding:20px;margin-top:8px">
      <h3 style="margin:0 0 8px;font-size:16px">Conseil de progression</h3>
      <p style="margin:0;color:var(--mut);font-size:13px">Réalisez les projets dans l'ordre. Le Projet 1 pose la base MCP. Le Projet 2 branche l'IA. Le Projet 3 ajoute le contrôle humain et la sécurité OAuth 2.1. Le Projet 4 assemble le tout en architecture multi-agents.</p>
    </div>
  `
})
export class ProjectsComponent {
  readonly course = inject(CourseService);
  readonly prog = inject(ProgressService);

  readonly doneCount = computed(() =>
    this.prog.countDone(this.course.projects.map((p) => p.id))
  );

  toggleProject(id: string): void {
    this.prog.toggle(id);
  }

  copy(code: string): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => undefined);
    }
  }
}

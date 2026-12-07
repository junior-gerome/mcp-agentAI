import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../core/services/course.service';
@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="page-head"><div>
    <div class="breadcrumb"><span>Parcours</span> › <span>Pratique</span></div>
    <h1>Projets pratiques fil rouge</h1>
    <p class="subtitle">Quatre projets progressifs pour transformer la compréhension en compétence. Chaque projet réutilise le cas métier de la gestion scolaire.</p>
  </div></div>
  <div class="proj-card" *ngFor="let p of course.projects">
    <span class="lvl">{{p.level}}</span>
    <h3>{{p.title}}</h3>
    <p>{{p.summary}}</p>
    <div class="proj-cols">
      <div><h4>Objectifs</h4><ul><li *ngFor="let o of p.objectives">{{o}}</li></ul></div>
      <div><h4>Livrables attendus</h4><ul><li *ngFor="let d of p.deliverables">{{d}}</li></ul></div>
    </div>
  </div>
  <div class="card" style="padding:20px;margin-top:8px"><h3 style="margin:0 0 8px;font-size:16px">Conseil de progression</h3>
  <p style="margin:0;color:var(--mut);font-size:13px">Réalisez les projets dans l'ordre. Le Projet 1 pose la base MCP. Le Projet 2 branche l'IA. Le Projet 3 ajoute le contrôle humain et la sécurité. Le Projet 4 assemble le tout en architecture multi-agents.</p></div>`
})
export class ProjectsComponent { constructor(public course: CourseService) {} }

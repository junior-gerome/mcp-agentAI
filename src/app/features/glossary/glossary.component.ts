import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../core/services/course.service';
@Component({
  selector: 'app-glossary',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="page-head"><div>
    <div class="breadcrumb"><span>Référence</span> › <span>Glossaire</span></div>
    <h1>Glossaire MCP &amp; Agents IA</h1>
    <p class="subtitle">Les termes essentiels, définis simplement pour les développeurs Java/Spring.</p>
  </div></div>
  <div class="glossary-grid">
    <div class="gloss-item" *ngFor="let g of course.glossary"><h4>{{g[0]}}</h4><p>{{g[1]}}</p></div>
  </div>`
})
export class GlossaryComponent { constructor(public course: CourseService) {} }

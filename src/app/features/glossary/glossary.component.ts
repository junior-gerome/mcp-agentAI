import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { GlossaryEntry } from '../../core/models/course.model';
import { CourseService } from '../../core/services/course.service';

@Component({
  selector: 'app-glossary',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-head">
      <div>
        <div class="breadcrumb"><span>Référence</span> › <span>Glossaire</span></div>
        <h1>Glossaire MCP &amp; Agents IA</h1>
        <p class="subtitle">Les {{course.glossary.length}} termes essentiels, définis simplement pour les développeurs Java/Spring.</p>
      </div>
      <div class="head-actions">
        <input
          type="search"
          [value]="query()"
          (input)="onSearch($event)"
          placeholder="Filtrer le glossaire..."
          aria-label="Filtrer le glossaire"
          style="padding:8px 12px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:inherit;font-size:13px;min-width:220px" />
      </div>
    </div>
    <div class="glossary-grid">
      @for (g of filtered(); track g[0]) {
        <div class="gloss-item"><h4>{{g[0]}}</h4><p>{{g[1]}}</p></div>
      } @empty {
        <p style="color:var(--mut);font-size:13px">Aucun terme ne correspond à « {{query()}} ».</p>
      }
    </div>
  `
})
export class GlossaryComponent {
  readonly course = inject(CourseService);
  readonly query = signal('');

  readonly filtered = computed<GlossaryEntry[]>(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.course.glossary;
    return this.course.glossary.filter(
      ([term, def]) => term.toLowerCase().includes(q) || def.toLowerCase().includes(q)
    );
  });

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.query.set(input?.value ?? '');
  }
}

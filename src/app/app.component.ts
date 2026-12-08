import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Module } from './core/models/course.model';
import { CourseService } from './core/services/course.service';
import { ProgressService } from './core/services/progress.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  readonly course = inject(CourseService);
  readonly prog = inject(ProgressService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  readonly sideOpen = signal(false);
  readonly searchQuery = signal('');

  get modules(): Module[] {
    return this.course.modules;
  }

  readonly filteredModules = computed<Module[]>(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.course.modules;
    return this.course.modules
      .map((m) => ({
        ...m,
        lessons: m.lessons.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.objective.toLowerCase().includes(q) ||
            m.title.toLowerCase().includes(q)
        )
      }))
      .filter((m) => m.lessons.length > 0);
  });

  get total(): number {
    return this.course.totalLessons();
  }

  readonly doneCount = computed(
    () => this.course.allLessons.filter((l) => this.prog.isDone(l.id)).length
  );

  readonly pct = computed(() =>
    this.total ? Math.round((this.doneCount() / this.total) * 100) : 0
  );

  modDone(m: Module): number {
    return m.lessons.filter((l) => this.prog.isDone(l.id)).length;
  }

  modPct(m: Module): number {
    return m.lessons.length ? Math.round((this.modDone(m) / m.lessons.length) * 100) : 0;
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.searchQuery.set(input?.value ?? '');
  }

  toggleSide(): void {
    this.sideOpen.update((v) => !v);
  }

  closeSide(): void {
    this.sideOpen.set(false);
  }

  reset(): void {
    if (confirm('Réinitialiser la progression ?')) {
      this.prog.reset();
      this.router.navigateByUrl('/');
    }
  }

  goNextIncomplete(): void {
    const next =
      this.course.allLessons.find((l) => !this.prog.isDone(l.id)) ?? this.course.allLessons[0];
    if (!next) return;
    const mod = this.course.modules.find((m) => m.lessons.some((l) => l.id === next.id));
    if (mod) {
      this.router.navigate(['/lesson', mod.slug, next.slug]);
    }
  }
}

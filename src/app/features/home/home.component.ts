import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LessonWithModule, Module } from '../../core/models/course.model';
import { CourseService } from '../../core/services/course.service';
import { ProgressService } from '../../core/services/progress.service';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './home.component.html'
})
export class HomeComponent {
  readonly course = inject(CourseService);
  readonly prog = inject(ProgressService);
  private readonly router = inject(Router);

  get modules(): Module[] {
    return this.course.modules;
  }

  get all(): LessonWithModule[] {
    return this.course.allLessons;
  }

  readonly pct = computed(() =>
    this.all.length
      ? Math.round((this.all.filter((l) => this.prog.isDone(l.id)).length / this.all.length) * 100)
      : 0
  );

  modPct(m: Module): number {
    const d = m.lessons.filter((l) => this.prog.isDone(l.id)).length;
    return m.lessons.length ? Math.round((d / m.lessons.length) * 100) : 0;
  }

  start(): void {
    const m = this.modules[0];
    if (m?.lessons[0]) {
      this.router.navigate(['/lesson', m.slug, m.lessons[0].slug]);
    }
  }

  cont(): void {
    const next = this.all.find((l) => !this.prog.isDone(l.id)) ?? this.all[0];
    if (!next) return;
    const m = this.modules.find((mm) => mm.lessons.some((l) => l.id === next.id));
    if (m) {
      this.router.navigate(['/lesson', m.slug, next.slug]);
    }
  }
}

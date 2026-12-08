import { Injectable } from '@angular/core';
import DATA from '../data/course-data.json';
import {
  CourseData,
  DiagramDef,
  GlossaryEntry,
  Lesson,
  LessonWithModule,
  Module,
  Project
} from '../models/course.model';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly data: CourseData = DATA as unknown as CourseData;

  readonly modules: Module[] = this.data.modules;
  readonly projects: Project[] = this.data.projects;
  readonly glossary: GlossaryEntry[] = this.data.glossary;
  readonly diagrams: Record<string, DiagramDef> = this.data.diagrams;

  readonly allLessons: LessonWithModule[] = this.modules.flatMap((m) =>
    m.lessons.map((l) => ({
      ...l,
      moduleId: m.id,
      moduleTitle: m.title,
      moduleSlug: m.slug,
      moduleColor: m.color,
      moduleIcon: m.icon
    }))
  );

  getModule(slug: string): Module | undefined {
    return this.modules.find((m) => m.slug === slug);
  }

  getLesson(
    moduleSlug: string,
    lessonSlug: string
  ): { m: Module | undefined; l: Lesson | undefined } {
    const m = this.getModule(moduleSlug);
    const l = m?.lessons.find((x) => x.slug === lessonSlug);
    return { m, l };
  }

  lessonIndex(id: string): number {
    return this.allLessons.findIndex((l) => l.id === id);
  }

  prevNext(id: string): { prev: LessonWithModule | undefined; next: LessonWithModule | undefined } {
    const i = this.lessonIndex(id);
    return {
      prev: i > 0 ? this.allLessons[i - 1] : undefined,
      next: i >= 0 ? this.allLessons[i + 1] : undefined
    };
  }

  totalLessons(): number {
    return this.allLessons.length;
  }
}

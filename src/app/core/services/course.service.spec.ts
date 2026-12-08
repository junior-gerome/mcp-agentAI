import { TestBed } from '@angular/core/testing';
import { CourseService } from './course.service';

describe('CourseService', () => {
  let service: CourseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CourseService);
  });

  it('should load 10 modules and 46 lessons', () => {
    expect(service.modules.length).toBe(10);
    expect(service.totalLessons()).toBe(46);
    expect(service.allLessons.length).toBe(46);
  });

  it('should load projects, glossary, and diagrams', () => {
    expect(service.projects.length).toBe(4);
    expect(service.glossary.length).toBe(22);
    expect(Object.keys(service.diagrams).length).toBe(11);
  });

  it('should resolve every diagram key referenced by a lesson', () => {
    for (const lesson of service.allLessons) {
      if (lesson.diagram) {
        expect(service.diagrams[lesson.diagram]).withContext(`Missing diagram ${lesson.diagram}`).toBeDefined();
      }
    }
  });

  it('should find a module and lesson by slug', () => {
    const firstMod = service.modules[0];
    const firstLesson = firstMod.lessons[0];

    const found = service.getLesson(firstMod.slug, firstLesson.slug);
    expect(found.m?.id).toBe(firstMod.id);
    expect(found.l?.id).toBe(firstLesson.id);
  });

  it('should return undefined for unknown slugs', () => {
    const missing = service.getLesson('unknown-mod', 'unknown-lesson');
    expect(missing.m).toBeUndefined();
    expect(missing.l).toBeUndefined();
  });

  it('should compute prev and next lessons accurately', () => {
    const first = service.allLessons[0];
    const second = service.allLessons[1];
    const last = service.allLessons[service.allLessons.length - 1];

    const pnFirst = service.prevNext(first.id);
    expect(pnFirst.prev).toBeUndefined();
    expect(pnFirst.next?.id).toBe(second.id);

    const pnLast = service.prevNext(last.id);
    expect(pnLast.next).toBeUndefined();
    expect(pnLast.prev).toBeDefined();
  });
});

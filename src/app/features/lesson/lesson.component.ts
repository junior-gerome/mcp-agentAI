import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { DiagramDef, Lesson, LessonWithModule, Module } from '../../core/models/course.model';
import { CourseService } from '../../core/services/course.service';
import { ProgressService } from '../../core/services/progress.service';
import { DiagramComponent } from '../../shared/diagram/diagram.component';

export type CodeTokenKind = 'plain' | 'comment' | 'string' | 'annotation' | 'keyword';

export interface CodeToken {
  text: string;
  kind: CodeTokenKind;
}

const CODE_TOKEN_RE =
  /(#[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@[A-Za-z_]\w*)|\b(public|private|protected|class|interface|record|enum|return|if|else|for|while|new|throw|throws|void|long|int|boolean|var|final|static|import|package|true|false|null|try|catch)\b/g;

export function tokenizeCode(raw: string): CodeToken[] {
  if (!raw) return [];
  const tokens: CodeToken[] = [];
  let lastIndex = 0;

  for (const match of raw.matchAll(CODE_TOKEN_RE)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ text: raw.slice(lastIndex, idx), kind: 'plain' });
    }
    const kind: CodeTokenKind = match[1]
      ? 'comment'
      : match[2]
        ? 'string'
        : match[3]
          ? 'annotation'
          : 'keyword';
    tokens.push({ text: match[0], kind });
    lastIndex = idx + match[0].length;
  }

  if (lastIndex < raw.length) {
    tokens.push({ text: raw.slice(lastIndex), kind: 'plain' });
  }
  return tokens;
}

@Component({
  selector: 'app-lesson',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DiagramComponent],
  templateUrl: './lesson.component.html'
})
export class LessonComponent {
  readonly course = inject(CourseService);
  readonly prog = inject(ProgressService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly mod = signal<Module | undefined>(undefined);
  readonly les = signal<Lesson | undefined>(undefined);
  readonly prev = signal<LessonWithModule | undefined>(undefined);
  readonly next = signal<LessonWithModule | undefined>(undefined);
  readonly modIdx = signal(0);
  readonly lesIdx = signal(0);
  readonly quizChecked = signal<Record<number, boolean>>({});
  readonly collapsedSections = signal<Record<number, boolean>>({});

  readonly quizScore = computed(
    () => Object.values(this.quizChecked()).filter(Boolean).length
  );

  readonly diagram = computed<DiagramDef | null>(() => {
    const key = this.les()?.diagram;
    return key ? (this.course.diagrams[key] ?? null) : null;
  });

  readonly codeTokens = computed<CodeToken[]>(() => tokenizeCode(this.les()?.code ?? ''));

  readonly fallbackText = computed(() => {
    const l = this.les();
    if (!l) return '';
    return l.architecture?.length ? l.architecture.join('\n') : (l.simple || '');
  });

  readonly fallbackNote = computed(() => {
    const l = this.les();
    if (!l) return '';
    return (l.summary && l.summary[0]) || l.objective || '';
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.load(p.get('module') || '', p.get('slug') || '');
    });
  }

  load(ms: string, ls: string): void {
    const { m, l } = this.course.getLesson(ms, ls);
    if (!m || !l) {
      this.router.navigateByUrl('/');
      return;
    }
    this.mod.set(m);
    this.les.set(l);
    this.modIdx.set(this.course.modules.findIndex((x) => x.id === m.id));
    this.lesIdx.set(m.lessons.findIndex((x) => x.id === l.id));
    const pn = this.course.prevNext(l.id);
    this.prev.set(pn.prev);
    this.next.set(pn.next);
    this.quizChecked.set({});
    this.collapsedSections.set({});
  }

  toggleQuizItem(index: number): void {
    this.quizChecked.update((map) => ({ ...map, [index]: !map[index] }));
  }

  toggleSection(sectionId: number): void {
    this.collapsedSections.update((map) => ({ ...map, [sectionId]: !map[sectionId] }));
  }

  isCollapsed(sectionId: number): boolean {
    return !!this.collapsedSections()[sectionId];
  }

  markDone(): void {
    const l = this.les();
    if (l) this.prog.toggle(l.id);
  }

  goPrev(): void {
    const p = this.prev();
    if (!p) return;
    const m = this.course.modules.find((mm) => mm.lessons.some((l) => l.id === p.id));
    if (m) this.router.navigate(['/lesson', m.slug, p.slug]);
  }

  goNext(): void {
    const n = this.next();
    const l = this.les();
    if (!n || !l) return;
    this.prog.markDone(l.id);
    const m = this.course.modules.find((mm) => mm.lessons.some((item) => item.id === n.id));
    if (m) this.router.navigate(['/lesson', m.slug, n.slug]);
  }

  copy(code: string): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => undefined);
    }
  }
}

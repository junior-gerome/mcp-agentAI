export type DiagramNodeTuple = [id: string, x: number, y: number, label: string];

export type DiagramStepTuple = [
  from: string,
  to: string,
  label: string,
  explanation: string,
  payload?: string
];

export interface DiagramQuiz {
  q: string;
  opts: string[];
  a: number;
  exp: string;
}

export interface DiagramDef {
  title: string;
  nodes: DiagramNodeTuple[];
  steps: DiagramStepTuple[];
  note?: string;
  quiz?: DiagramQuiz;
}

export interface LessonQuizItem {
  q: string;
  a: string;
}

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  duration: string;
  objective: string;
  problem: string;
  why: string;
  simple: string;
  analogy: string;
  technical: string;
  architecture: string[];
  example: string;
  code?: string | null;
  codeExp?: string | null;
  errors: string[];
  practices: string[];
  exercise: string;
  correction: string;
  summary: string[];
  quiz: LessonQuizItem[];
  diagram?: string | null;
}

export interface LessonWithModule extends Lesson {
  moduleId: string;
  moduleTitle: string;
  moduleSlug: string;
  moduleColor: string;
  moduleIcon: string;
}

export interface Module {
  id: string;
  slug: string;
  title: string;
  desc: string;
  icon: string;
  color: string;
  lessons: Lesson[];
}

export interface Project {
  id: string;
  title: string;
  level: string;
  summary: string;
  stack: string[];
  objectives: string[];
  deliverables: string[];
  structure: string;
  steps: string[];
  starterCode: string;
  solution: string;
}

export type GlossaryEntry = [term: string, definition: string];

export interface CourseData {
  modules: Module[];
  projects: Project[];
  glossary: GlossaryEntry[];
  diagrams: Record<string, DiagramDef>;
}

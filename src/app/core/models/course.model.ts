export interface DiagramStep {
  from: string; to: string; label: string; explanation: string; payload: string;
}
export interface DiagramNode { id: string; label: string; x: number; y: number; w?: number; h?: number; icon?: string; }
export interface DiagramDef {
  id: string; title: string; nodes: DiagramNode[]; steps: DiagramStep[]; note?: string;
  quiz?: { question: string; options: string[]; answer: number; explanation: string };
}
export interface LessonSection { key: string; title: string; content: string; }
export interface QuizItem { question: string; answer: string; }
export interface Lesson {
  id: string; slug: string; title: string; duration: string;
  objective: string; problem: string; why: string; simple: string; analogy: string;
  technical: string; architecture: string[]; example: string;
  code?: string; codeExplanation?: string;
  errors: string[]; bestPractices: string[]; exercise: string; correction: string;
  summary: string[]; quiz: QuizItem[]; diagram?: DiagramDef;
}
export interface Module {
  id: string; slug: string; title: string; description: string; icon: string; color: string; lessons: Lesson[];
}
export interface ProjectDef { id: string; title: string; level: string; summary: string; objectives: string[]; deliverables: string[]; }

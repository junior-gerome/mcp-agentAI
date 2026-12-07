import { Injectable } from '@angular/core';
import DATA from '../data/course-data.json';

export interface DiagramDef { title:string; nodes:any[]; steps:any[]; note?:string; quiz?:{q:string;opts:string[];a:number;exp:string}; }
export interface Lesson { id:string; slug:string; title:string; duration:string; objective:string; problem:string; why:string; simple:string; analogy:string; technical:string; architecture:string[]; example:string; code?:string|null; codeExp?:string|null; errors:string[]; practices:string[]; exercise:string; correction:string; summary:string[]; quiz:{q:string;a:string}[]; diagram?:string|null; }
export interface Module { id:string; slug:string; title:string; desc:string; icon:string; color:string; lessons:Lesson[]; }
export interface Project { id:string; title:string; level:string; summary:string; objectives:string[]; deliverables:string[]; }

@Injectable({providedIn:'root'})
export class CourseService {
  data:any = DATA as any;
  modules: Module[] = this.data.modules;
  projects: Project[] = this.data.projects;
  glossary: [string,string][] = this.data.glossary;
  diagrams: Record<string, DiagramDef> = this.data.diagrams;
  allLessons = this.modules.flatMap(m => m.lessons.map(l => ({...l, moduleId:m.id, moduleTitle:m.title, moduleSlug:m.slug, moduleColor:m.color, moduleIcon:m.icon})));
  getModule(slug:string){ return this.modules.find(m=>m.slug===slug); }
  getLesson(moduleSlug:string, lessonSlug:string){ const m=this.getModule(moduleSlug); const l=m?.lessons.find(x=>x.slug===lessonSlug); return {m,l}; }
  lessonIndex(id:string){ return this.allLessons.findIndex(l=>l.id===id); }
  prevNext(id:string){ const i=this.lessonIndex(id); return {prev:this.allLessons[i-1], next:this.allLessons[i+1]}; }
  totalLessons(){ return this.allLessons.length; }
}

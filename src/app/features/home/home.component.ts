import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { ProgressService } from '../../core/services/progress.service';

@Component({ selector:'app-home', standalone:true, imports:[CommonModule, RouterLink], templateUrl:'./home.component.html' })
export class HomeComponent {
  constructor(public course: CourseService, public prog: ProgressService, private router: Router){}
  get modules(){ return this.course.modules; }
  get all(){ return this.course.allLessons; }
  pct(){ return this.all.length? Math.round(this.all.filter(l=>this.prog.isDone(l.id)).length/this.all.length*100):0; }
  modPct(m:any){ const d=m.lessons.filter((l:any)=>this.prog.isDone(l.id)).length; return m.lessons.length?Math.round(d/m.lessons.length*100):0; }
  start(){ const m=this.modules[0]; this.router.navigate(['/lesson', m.slug, m.lessons[0].slug]); }
  cont(){ const next=this.all.find(l=>!this.prog.isDone(l.id))||this.all[0]; const m=this.modules.find(mm=>mm.lessons.some((l:any)=>l.id===next.id))!; this.router.navigate(['/lesson', m.slug, next.slug]); }
}

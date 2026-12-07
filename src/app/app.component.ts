import { Component, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CourseService } from './core/services/course.service';
import { ProgressService } from './core/services/progress.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  sideOpen = false;
  constructor(public course: CourseService, public prog: ProgressService, private router: Router) {
    this.prog.doneMap(); // init
  }
  get modules(){ return this.course.modules; }
  get total(){ return this.course.totalLessons(); }
  doneCount = computed(()=> this.course.allLessons.filter(l=>this.prog.isDone(l.id)).length);
  pct = computed(()=> this.total? Math.round(this.doneCount()/this.total*100):0);
  modDone(m:any){ return m.lessons.filter((l:any)=>this.prog.isDone(l.id)).length; }
  modPct(m:any){ return m.lessons.length? Math.round(this.modDone(m)/m.lessons.length*100):0; }
  toggleSide(){ this.sideOpen=!this.sideOpen; }
  closeSide(){ this.sideOpen=false; }
  reset(){ if(confirm('R?initialiser la progression ?')){ this.prog.reset(); this.router.navigateByUrl('/'); } }
  goNextIncomplete(){
    const next=this.course.allLessons.find(l=>!this.prog.isDone(l.id)) || this.course.allLessons[0];
    const mod=this.course.modules.find(m=>m.lessons.some((l:any)=>l.id===next.id));
    if(mod) this.router.navigate(['/lesson', mod.slug, next.slug]);
  }
}

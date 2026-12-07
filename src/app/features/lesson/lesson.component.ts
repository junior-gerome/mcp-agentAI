import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { ProgressService } from '../../core/services/progress.service';
import { DiagramComponent } from '../../shared/diagram/diagram.component';

@Component({
  selector: 'app-lesson',
  standalone: true,
  imports: [CommonModule, DiagramComponent],
  templateUrl: './lesson.component.html'
})
export class LessonComponent {
  mod: any; les: any; prev: any; next: any; modIdx = 0; lesIdx = 0;
  constructor(private route: ActivatedRoute, private router: Router, public course: CourseService, public prog: ProgressService) {
    this.route.paramMap.subscribe(p => this.load(p.get('module')||'', p.get('slug')||''));
  }
  load(ms: string, ls: string) {
    const {m,l} = this.course.getLesson(ms, ls);
    if(!m || !l){ this.router.navigateByUrl('/'); return; }
    this.mod = m; this.les = l;
    this.modIdx = this.course.modules.findIndex(x=>x.id===m.id);
    this.lesIdx = m.lessons.findIndex((x:any)=>x.id===l.id);
    const pn = this.course.prevNext(l.id); this.prev = pn.prev; this.next = pn.next;
  }
  get diagram(){ return this.les?.diagram ? this.course.diagrams[this.les.diagram] : null; }
  get fallbackText(){ if(this.les?.architecture?.length) return this.les.architecture.join('\n'); return this.les?.simple || ''; }
  get fallbackNote(){ return (this.les?.summary && this.les.summary[0]) || this.les?.objective || ''; }
  markDone(){ this.prog.toggle(this.les.id); }
  goPrev(){ if(!this.prev) return; const m=this.course.modules.find(mm=>mm.lessons.some((l:any)=>l.id===this.prev.id))!; this.router.navigate(['/lesson',m.slug,this.prev.slug]); }
  goNext(){ if(!this.next) return; this.prog.markDone(this.les.id); const m=this.course.modules.find(mm=>mm.lessons.some((l:any)=>l.id===this.next.id))!; this.router.navigate(['/lesson',m.slug,this.next.slug]); }
  copy(code:string){ if(navigator.clipboard) navigator.clipboard.writeText(code).catch(()=>{}); }
}

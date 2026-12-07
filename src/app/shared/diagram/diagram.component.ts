import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-diagram',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="card diagram-card" *ngIf="d">
    <h3>{{d.title}}</h3>
    <p class="d-sub">Animation pas à pas — observez le flux réel entre les composants.</p>
    <div class="dg-canvas">
      <svg [attr.viewBox]="'0 0 760 320'" role="img">
        <defs>
          <marker [id]="'arrow-'+uid" markerWidth="10" markerHeight="8" refX="8" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#b9c8de"/></marker>
          <marker [id]="'arrowA-'+uid" markerWidth="10" markerHeight="8" refX="8" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#3b82f6"/></marker>
        </defs>
        <g *ngFor="let lk of links">
          <line class="dg-link" [class.active]="isLinkActive(lk)"
            [attr.x1]="nodeMap[lk[0]].x" [attr.y1]="nodeMap[lk[0]].y"
            [attr.x2]="nodeMap[lk[1]].x" [attr.y2]="nodeMap[lk[1]].y"
            [attr.marker-end]="'url(#'+(isLinkActive(lk)?'arrowA-':'arrow-')+uid+')'"></line>
        </g>
        <g *ngFor="let n of d.nodes" class="dg-node" [class.active]="isNodeActive(n[0])" [class.dim]="step>=0 && !isNodeActive(n[0])" [attr.transform]="'translate('+n[1]+','+n[2]+')'">
          <rect [attr.x]="-boxW(n[3])/2" y="-22" [attr.width]="boxW(n[3])" height="44" rx="10"></rect>
          <text text-anchor="middle" dominant-baseline="middle" y="1">{{n[3]}}</text>
        </g>
        <circle class="dg-packet" r="7" [attr.cx]="packet.x" [attr.cy]="packet.y" [style.opacity]="packet.show?1:0"></circle>
        <text class="dg-label" x="380" y="24" text-anchor="middle">{{currentStep()?.[2] || ''}}</text>
      </svg>
    </div>
    <div class="dg-progress"><span class="dg-prog-bar" [style.width.%]="progress()"></span></div>
    <div class="dg-controls">
      <button class="dg-btn" (click)="prev()" title="Étape précédente">◀</button>
      <button class="dg-btn play" (click)="togglePlay()">{{playing?'⏸ Pause':'▶ Lecture'}}</button>
      <button class="dg-btn" (click)="next()" title="Étape suivante">▶</button>
      <button class="dg-btn" (click)="doReset()" title="Recommencer">↺</button>
      <span class="dg-step-info">{{step>=0 ? (step+1) : 0}} / {{d.steps.length}}</span>
    </div>
    <div class="dg-explain">
      <div class="step-badge">Étape {{step>=0?step+1:0}} sur {{d.steps.length}}</div>
      <h4 class="dg-title">{{currentStep()?.[2] || 'Prêt à démarrer'}}</h4>
      <p class="dg-text">{{currentStep()?.[3] || 'Cliquez sur Lecture ou ▶ pour voir le mécanisme étape par étape.'}}</p>
      <div class="dg-payload" *ngIf="currentStep()?.[4]">{{currentStep()?.[4]}}</div>
    </div>
    <div class="dg-note" *ngIf="d.note"><strong>Point clé :</strong> {{d.note}}</div>
    <div class="dg-quiz" *ngIf="d.quiz as q">
      <h4>Vérifiez votre compréhension</h4>
      <p style="margin:0 0 8px;font-size:13px">{{q.q}}</p>
      <div class="dg-opts">
        <button class="dg-opt" *ngFor="let o of q.opts; let i=index" (click)="answer(i)" [disabled]="answered>=0"
          [class.good]="answered>=0 && i===q.a" [class.bad]="answered===i && i!==q.a">{{o}}</button>
      </div>
      <div class="dg-feedback" *ngIf="answered>=0" [style.color]="answered===q.a?'var(--ok)':'#b45309'">{{(answered===q.a?'Correct. ':'Pas tout à fait. ') + q.exp}}</div>
    </div>
  </div>
  <div class="card diagram-card" *ngIf="!d && fallback">
    <h3>Vue synthétique du flux</h3>
    <p class="d-sub">Ce chapitre pose une base conceptuelle. Les étapes animées détaillées apparaissent sur les chapitres à mécanisme.</p>
    <div class="arch-box" style="min-height:220px">{{fallbackText}}</div>
    <div class="dg-note"><strong>À retenir :</strong> {{fallbackNote}}</div>
  </div>
  `
})
export class DiagramComponent implements OnChanges, OnDestroy {
  @Input() d: any;
  @Input() uid: string = 'dg';
  @Input() fallback = false;
  @Input() fallbackText = '';
  @Input() fallbackNote = '';

  step = -1;
  playing = false;
  answered = -1;
  packet = { x: -20, y: -20, show: false };
  nodeMap: Record<string, any> = {};
  links: any[] = [];
  private timer: any;
  private raf: any;

  ngOnChanges() { this.doReset(); this.build(); }
  ngOnDestroy() { this.stopTimer(); }

  build() {
    this.nodeMap = {};
    this.links = [];
    if (!this.d) return;
    this.d.nodes.forEach((n: any) => this.nodeMap[n[0]] = { x: n[1], y: n[2], label: n[3] });
    const seen: any = {};
    this.d.steps.forEach((s: any) => {
      const k = s[0] + '-' + s[1];
      if (seen[k] || s[0] === s[1]) return;
      seen[k] = true;
      this.links.push([s[0], s[1]]);
    });
  }

  boxW(label: string) { return Math.max(110, (label || '').length * 7.2 + 24); }
  currentStep() { return (this.d && this.step >= 0) ? this.d.steps[this.step] : null; }
  progress() { return (this.d && this.step >= 0) ? ((this.step + 1) / this.d.steps.length * 100) : 0; }
  isNodeActive(id: string) { const s = this.currentStep(); return !!s && (s[0] === id || s[1] === id); }
  isLinkActive(lk: any) { const s = this.currentStep(); return !!s && ((s[0] === lk[0] && s[1] === lk[1]) || (s[0] === lk[1] && s[1] === lk[0])); }

  stopTimer() {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
  }

  showStep(i: number, animate = true) {
    if (!this.d) return;
    if (i < 0) i = 0;
    if (i >= this.d.steps.length) i = this.d.steps.length - 1;
    this.step = i;
    const s = this.d.steps[i];
    this.stopTimer();
    if (animate) this.animatePacket(s[0], s[1], () => { if (this.playing) this.timer = setTimeout(() => this.next(), 1400); });
    else {
      const b = this.nodeMap[s[1]];
      if (b) this.packet = { x: b.x, y: b.y, show: true };
    }
  }

  animatePacket(from: string, to: string, done: () => void) {
    const a = this.nodeMap[from];
    const b = this.nodeMap[to];
    if (!a || !b || (a.x === b.x && a.y === b.y)) { this.packet.show = false; done(); return; }
    const duration = 900;
    const t0 = performance.now();
    this.packet.show = true;
    const frame = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      this.packet.x = a.x + (b.x - a.x) * e;
      this.packet.y = a.y + (b.y - a.y) * e;
      if (p < 1) this.raf = requestAnimationFrame(frame);
      else { this.raf = null; done(); }
    };
    this.raf = requestAnimationFrame(frame);
  }

  next() {
    if (!this.d) return;
    if (this.step < this.d.steps.length - 1) this.showStep(this.step + 1, true);
    else this.playing = false;
  }

  prev() {
    if (this.step > 0) this.showStep(this.step - 1, false);
    else this.showStep(0, false);
  }

  doReset() {
    this.stopTimer();
    this.playing = false;
    this.step = -1;
    this.answered = -1;
    this.packet = { x: -20, y: -20, show: false };
  }

  togglePlay() {
    if (this.playing) { this.playing = false; this.stopTimer(); }
    else {
      this.playing = true;
      if (this.step < 0) this.showStep(0, true);
      else if (this.step >= (this.d?.steps?.length || 1) - 1) this.showStep(0, true);
      else this.next();
    }
  }

  answer(i: number) { if (this.answered >= 0) return; this.answered = i; }
}

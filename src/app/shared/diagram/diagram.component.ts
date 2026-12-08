import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal
} from '@angular/core';
import { DiagramDef, DiagramStepTuple } from '../../core/models/course.model';

export type NodeKind =
  | 'client'
  | 'llm'
  | 'server'
  | 'database'
  | 'security'
  | 'orchestrator'
  | 'tool';

interface NodeVisual {
  kind: NodeKind;
  roleLabel: string;
  accent: string;
}

interface DiagramNodeCoord {
  x: number;
  y: number;
  label: string;
  visual: NodeVisual;
}

type DiagramLink = [from: string, to: string];

interface PacketState {
  x: number;
  y: number;
  show: boolean;
}

function classifyNode(label: string): NodeVisual {
  const l = label.toLowerCase();
  if (l.includes('llm')) {
    return { kind: 'llm', roleLabel: 'Modèle IA', accent: '#8b5cf6' };
  }
  if (l.includes('auth') || l.includes('security') || l.includes('policy')) {
    return { kind: 'security', roleLabel: 'Sécurité', accent: '#ef4444' };
  }
  if (
    l.includes('base') ||
    l.includes('vecteur') ||
    l.includes('document') ||
    l.includes('converter') ||
    l.includes('rapport')
  ) {
    return { kind: 'database', roleLabel: 'Données', accent: '#10b981' };
  }
  if (l.includes('serveur') || l.includes('server') || l.includes('agent')) {
    return { kind: 'server', roleLabel: 'Serveur', accent: '#2563eb' };
  }
  if (l.includes('orchestrateur') || l.includes('host') || l.includes('application') || l.includes('chatclient')) {
    return { kind: 'orchestrator', roleLabel: 'Hôte / Hub', accent: '#f97316' };
  }
  if (l.includes('outil') || l.includes('tool') || l.includes('fonction') || l.includes('action') || l.includes('environnement') || l.includes('juge') || l.includes('judge')) {
    return { kind: 'tool', roleLabel: 'Capacité', accent: '#0891b2' };
  }
  return { kind: 'client', roleLabel: 'Client', accent: '#4f46e5' };
}

@Component({
  selector: 'app-diagram',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (d(); as diag) {
      <div class="card diagram-card" tabindex="0" (keydown)="onKeyDown($event)">
        <div class="dg-head">
          <div>
            <h3>{{diag.title}}</h3>
            <p class="d-sub">Architecture interactive — chaque composant reflète son rôle technique.</p>
          </div>
          <span class="pill">{{step() >= 0 ? (step() + 1) : 0}} / {{diag.steps.length}} étapes</span>
        </div>

        <div class="dg-canvas">
          <svg [attr.viewBox]="'-24 0 808 320'" role="img" [attr.aria-label]="diag.title">
            <defs>
              <marker [id]="'arrow-' + uid()" markerWidth="10" markerHeight="8" refX="8" refY="4" orient="auto">
                <path d="M0,0 L10,4 L0,8 z" fill="#94a3b8"/>
              </marker>
              <marker [id]="'arrowA-' + uid()" markerWidth="10" markerHeight="8" refX="8" refY="4" orient="auto">
                <path d="M0,0 L10,4 L0,8 z" fill="#2563eb"/>
              </marker>
            </defs>

            @for (lk of links(); track lk[0] + '-' + lk[1]) {
              <g>
                <line class="dg-link" [class.active]="isLinkActive(lk)"
                  [attr.x1]="nodeMap()[lk[0]].x" [attr.y1]="nodeMap()[lk[0]].y"
                  [attr.x2]="nodeMap()[lk[1]].x" [attr.y2]="nodeMap()[lk[1]].y"
                  [attr.marker-end]="'url(#' + (isLinkActive(lk) ? 'arrowA-' : 'arrow-') + uid() + ')'"></line>
              </g>
            }

            @for (n of diag.nodes; track n[0]) {
              @let vis = nodeMap()[n[0]].visual;
              @let w = boxW(n[3]);
              <g class="dg-node"
                [class.active]="isNodeActive(n[0])"
                [class.dim]="step() >= 0 && !isNodeActive(n[0])"
                [attr.transform]="'translate(' + n[1] + ',' + n[2] + ')'">
                <!-- Card container -->
                <rect class="node-box" [attr.x]="-w / 2" y="-30" [attr.width]="w" height="60" rx="12"
                  [style.stroke]="isNodeActive(n[0]) ? vis.accent : null"></rect>
                <!-- Icon badge -->
                <rect class="node-badge" [attr.x]="-w / 2 + 8" y="-20" width="36" height="40" rx="8"
                  [style.stroke]="vis.accent"></rect>

                <!-- Semantic vector icon -->
                @switch (vis.kind) {
                  @case ('server') {
                    <!-- 3U Server Rack -->
                    <g [attr.transform]="'translate(' + (-w / 2 + 14) + ',-14)'" [attr.stroke]="vis.accent" fill="none" stroke-width="1.6" stroke-linecap="round">
                      <rect x="1" y="2" width="22" height="7" rx="2"></rect>
                      <rect x="1" y="11" width="22" height="7" rx="2"></rect>
                      <rect x="1" y="20" width="22" height="7" rx="2"></rect>
                      <circle cx="5" cy="5.5" r="1" [attr.fill]="vis.accent"></circle>
                      <circle cx="5" cy="14.5" r="1" [attr.fill]="vis.accent"></circle>
                      <circle cx="5" cy="23.5" r="1" [attr.fill]="vis.accent"></circle>
                      <line x1="15" y1="5.5" x2="20" y2="5.5"></line>
                      <line x1="15" y1="14.5" x2="20" y2="14.5"></line>
                      <line x1="15" y1="23.5" x2="20" y2="23.5"></line>
                    </g>
                  }
                  @case ('database') {
                    <!-- 3D Database Cylinder -->
                    <g [attr.transform]="'translate(' + (-w / 2 + 15) + ',-13)'" [attr.stroke]="vis.accent" fill="none" stroke-width="1.6">
                      <ellipse cx="11" cy="5" rx="9" ry="3.5"></ellipse>
                      <path d="M2,5 L2,21 C2,23 6,24.5 11,24.5 C16,24.5 20,23 20,21 L20,5"></path>
                      <path d="M2,13 C2,15 6,16.5 11,16.5 C16,16.5 20,15 20,13"></path>
                    </g>
                  }
                  @case ('llm') {
                    <!-- AI Neural Chip -->
                    <g [attr.transform]="'translate(' + (-w / 2 + 14) + ',-13)'" [attr.stroke]="vis.accent" fill="none" stroke-width="1.6" stroke-linecap="round">
                      <rect x="5" y="5" width="14" height="14" rx="3"></rect>
                      <path d="M12,8 L13.2,10.8 L16,12 L13.2,13.2 L12,16 L10.8,13.2 L8,12 L10.8,10.8 Z" [attr.fill]="vis.accent"></path>
                      <line x1="9" y1="1" x2="9" y2="5"></line>
                      <line x1="15" y1="1" x2="15" y2="5"></line>
                      <line x1="9" y1="19" x2="9" y2="23"></line>
                      <line x1="15" y1="19" x2="15" y2="23"></line>
                      <line x1="1" y1="9" x2="5" y2="9"></line>
                      <line x1="1" y1="15" x2="5" y2="15"></line>
                      <line x1="19" y1="9" x2="23" y2="9"></line>
                      <line x1="19" y1="15" x2="23" y2="15"></line>
                    </g>
                  }
                  @case ('security') {
                    <!-- Shield + Lock -->
                    <g [attr.transform]="'translate(' + (-w / 2 + 15) + ',-13)'" [attr.stroke]="vis.accent" fill="none" stroke-width="1.6" stroke-linejoin="round">
                      <path d="M11,1 L20,4.5 L20,12 C20,18 16,22.5 11,25 C6,22.5 2,18 2,12 L2,4.5 Z"></path>
                      <rect x="8" y="11" width="6" height="5" rx="1"></rect>
                      <path d="M9.5,11 L9.5,9 C9.5,8 10.2,7.5 11,7.5 C11.8,7.5 12.5,8 12.5,9 L12.5,11"></path>
                    </g>
                  }
                  @case ('orchestrator') {
                    <!-- Router / Orchestrator Hub -->
                    <g [attr.transform]="'translate(' + (-w / 2 + 14) + ',-13)'" [attr.stroke]="vis.accent" fill="none" stroke-width="1.6" stroke-linecap="round">
                      <circle cx="12" cy="12" r="4"></circle>
                      <circle cx="4" cy="5" r="2"></circle>
                      <circle cx="20" cy="5" r="2"></circle>
                      <circle cx="4" cy="19" r="2"></circle>
                      <circle cx="20" cy="19" r="2"></circle>
                      <line x1="6" y1="6.5" x2="9" y2="9.5"></line>
                      <line x1="18" y1="6.5" x2="15" y2="9.5"></line>
                      <line x1="6" y1="17.5" x2="9" y2="14.5"></line>
                      <line x1="18" y1="17.5" x2="15" y2="14.5"></line>
                    </g>
                  }
                  @case ('tool') {
                    <!-- Gear / Tool Module -->
                    <g [attr.transform]="'translate(' + (-w / 2 + 14) + ',-13)'" [attr.stroke]="vis.accent" fill="none" stroke-width="1.6" stroke-linecap="round">
                      <circle cx="12" cy="12" r="4"></circle>
                      <path d="M12,2 L12,5 M12,19 L12,22 M2,12 L5,12 M19,12 L22,12 M4.9,4.9 L7,7 M17,17 L19.1,19.1 M19.1,4.9 L17,7 M7,17 L4.9,19.1"></path>
                    </g>
                  }
                  @default {
                    <!-- Laptop / Client Workstation -->
                    <g [attr.transform]="'translate(' + (-w / 2 + 14) + ',-12)'" [attr.stroke]="vis.accent" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="4" y="3" width="16" height="12" rx="2"></rect>
                      <path d="M1,18 L23,18 L21,21 L3,21 Z"></path>
                    </g>
                  }
                }

                <!-- Role micro-label + Node title -->
                <text class="node-role" [attr.x]="-w / 2 + 52" y="-8">{{vis.roleLabel}}</text>
                <text class="node-title" [attr.x]="-w / 2 + 52" y="10">{{n[3]}}</text>
              </g>
            }

            <circle class="dg-packet" r="7" [attr.cx]="packet().x" [attr.cy]="packet().y" [style.opacity]="packet().show ? 1 : 0"></circle>
            <text class="dg-label" x="380" y="20" text-anchor="middle">{{currentStep()?.[2] || ''}}</text>
          </svg>
        </div>

        <div class="dg-progress"><span class="dg-prog-bar" [style.width.%]="progress()"></span></div>

        <div class="dg-controls">
          <button class="dg-btn" (click)="prev()" title="Étape précédente">◀</button>
          <button class="dg-btn play" (click)="togglePlay()">{{playing() ? '⏸ Pause' : '▶ Lecture'}}</button>
          <button class="dg-btn" (click)="next()" title="Étape suivante">▶</button>
          <button class="dg-btn" (click)="doReset()" title="Recommencer">↺</button>
          <span class="dg-step-info">{{step() >= 0 ? (step() + 1) : 0}} / {{diag.steps.length}}</span>
        </div>

        <div class="dg-timeline" aria-label="Étapes du diagramme">
          @for (s of diag.steps; track $index; let i = $index) {
            <button class="dg-step-pill" [class.active]="step() === i" (click)="showStep(i, false)">
              {{i + 1}}. {{s[2]}}
            </button>
          }
        </div>

        <div class="dg-explain">
          <div class="step-badge">Étape {{step() >= 0 ? step() + 1 : 0}} sur {{diag.steps.length}}</div>
          <h4 class="dg-title">{{currentStep()?.[2] || 'Prêt à démarrer'}}</h4>
          <p class="dg-text">{{currentStep()?.[3] || 'Cliquez sur Lecture ou sur une étape ci-dessus pour observer le flux.'}}</p>
          @if (currentStep()?.[4]; as payload) {
            <div class="dg-payload">{{payload}}</div>
          }
        </div>

        @if (diag.note) {
          <div class="dg-note"><strong>Point clé :</strong> {{diag.note}}</div>
        }

        @if (diag.quiz; as q) {
          <div class="dg-quiz">
            <h4>Vérifiez votre compréhension</h4>
            <p style="margin:0 0 8px;font-size:13px">{{q.q}}</p>
            <div class="dg-opts">
              @for (o of q.opts; track $index; let i = $index) {
                <button class="dg-opt" (click)="answer(i)" [disabled]="answered() >= 0"
                  [class.good]="answered() >= 0 && i === q.a" [class.bad]="answered() === i && i !== q.a">{{o}}</button>
              }
            </div>
            @if (answered() >= 0) {
              <div class="dg-feedback" [style.color]="answered() === q.a ? 'var(--ok)' : '#ef4444'">
                {{(answered() === q.a ? 'Correct. ' : 'Pas tout à fait. ') + q.exp}}
              </div>
            }
          </div>
        }
      </div>
    } @else if (fallback()) {
      <div class="card diagram-card">
        <h3>Vue synthétique du flux</h3>
        <p class="d-sub">Ce chapitre pose une base conceptuelle. Les étapes animées détaillées apparaissent sur les chapitres à mécanisme.</p>
        <div class="arch-box" style="min-height:220px">{{fallbackText()}}</div>
        <div class="dg-note"><strong>À retenir :</strong> {{fallbackNote()}}</div>
      </div>
    }
  `
})
export class DiagramComponent {
  readonly d = input<DiagramDef | null | undefined>(null);
  readonly uid = input<string>('dg');
  readonly fallback = input<boolean>(false);
  readonly fallbackText = input<string>('');
  readonly fallbackNote = input<string>('');

  readonly step = signal<number>(-1);
  readonly playing = signal<boolean>(false);
  readonly answered = signal<number>(-1);
  readonly packet = signal<PacketState>({ x: -20, y: -20, show: false });

  readonly nodeMap = computed<Record<string, DiagramNodeCoord>>(() => {
    const diag = this.d();
    const map: Record<string, DiagramNodeCoord> = {};
    if (!diag) return map;
    for (const n of diag.nodes) {
      map[n[0]] = { x: n[1], y: n[2], label: n[3], visual: classifyNode(n[3]) };
    }
    return map;
  });

  readonly links = computed<DiagramLink[]>(() => {
    const diag = this.d();
    const nodes = this.nodeMap();
    if (!diag) return [];
    const seen = new Set<string>();
    const result: DiagramLink[] = [];
    for (const s of diag.steps) {
      if (!nodes[s[0]] || !nodes[s[1]]) continue;
      const k = `${s[0]}-${s[1]}`;
      if (seen.has(k) || s[0] === s[1]) continue;
      seen.add(k);
      result.push([s[0], s[1]]);
    }
    return result;
  });

  readonly currentStep = computed<DiagramStepTuple | null>(() => {
    const diag = this.d();
    const s = this.step();
    return diag && s >= 0 ? (diag.steps[s] ?? null) : null;
  });

  readonly progress = computed<number>(() => {
    const diag = this.d();
    const s = this.step();
    return diag && s >= 0 && diag.steps.length ? ((s + 1) / diag.steps.length) * 100 : 0;
  });

  private timer: ReturnType<typeof setTimeout> | null = null;
  private raf: number | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.stopTimer());

    effect(() => {
      this.d();
      this.doReset();
    });
  }

  boxW(label: string): number {
    return Math.max(146, (label || '').length * 6.8 + 68);
  }

  nodeKind(label: string): NodeKind {
    return classifyNode(label).kind;
  }

  isNodeActive(id: string): boolean {
    const s = this.currentStep();
    return !!s && (s[0] === id || s[1] === id);
  }

  isLinkActive(lk: DiagramLink): boolean {
    const s = this.currentStep();
    return !!s && ((s[0] === lk[0] && s[1] === lk[1]) || (s[0] === lk[1] && s[1] === lk[0]));
  }

  stopTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.raf !== null) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }

  showStep(i: number, animate = true): void {
    const diag = this.d();
    if (!diag || !diag.steps.length) return;
    const clamped = Math.max(0, Math.min(i, diag.steps.length - 1));
    this.step.set(clamped);
    const s = diag.steps[clamped];
    this.stopTimer();
    if (animate) {
      this.animatePacket(s[0], s[1], () => {
        if (this.playing()) {
          this.timer = setTimeout(() => this.next(), 1400);
        }
      });
    } else {
      const b = this.nodeMap()[s[1]];
      if (b) {
        this.packet.set({ x: b.x, y: b.y, show: true });
      }
    }
  }

  animatePacket(from: string, to: string, done: () => void): void {
    const nodes = this.nodeMap();
    const a = nodes[from];
    const b = nodes[to];
    if (!a || !b || (a.x === b.x && a.y === b.y)) {
      this.packet.update((p) => ({ ...p, show: false }));
      done();
      return;
    }
    const duration = 900;
    const t0 = performance.now();
    this.packet.update((p) => ({ ...p, show: true }));
    const frame = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      this.packet.set({
        x: a.x + (b.x - a.x) * e,
        y: a.y + (b.y - a.y) * e,
        show: true
      });
      if (p < 1) {
        this.raf = requestAnimationFrame(frame);
      } else {
        this.raf = null;
        done();
      }
    };
    this.raf = requestAnimationFrame(frame);
  }

  next(): void {
    const diag = this.d();
    if (!diag) return;
    if (this.step() < diag.steps.length - 1) {
      this.showStep(this.step() + 1, true);
    } else {
      this.playing.set(false);
    }
  }

  prev(): void {
    if (this.step() > 0) {
      this.showStep(this.step() - 1, false);
    } else {
      this.showStep(0, false);
    }
  }

  doReset(): void {
    this.stopTimer();
    this.playing.set(false);
    this.step.set(-1);
    this.answered.set(-1);
    this.packet.set({ x: -20, y: -20, show: false });
  }

  togglePlay(): void {
    const diag = this.d();
    if (this.playing()) {
      this.playing.set(false);
      this.stopTimer();
    } else {
      this.playing.set(true);
      const maxIdx = (diag?.steps?.length || 1) - 1;
      if (this.step() < 0 || this.step() >= maxIdx) {
        this.showStep(0, true);
      } else {
        this.next();
      }
    }
  }

  answer(i: number): void {
    if (this.answered() >= 0) return;
    this.answered.set(i);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key === ' ') {
      const target = event.target as HTMLElement | null;
      if (target?.tagName !== 'BUTTON') {
        event.preventDefault();
        this.togglePlay();
      }
    }
  }
}

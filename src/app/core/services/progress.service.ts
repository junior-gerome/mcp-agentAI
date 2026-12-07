import { Injectable, signal, computed } from '@angular/core';

const KEY='mcp-academy-v1';
@Injectable({providedIn:'root'})
export class ProgressService {
  private state = signal<{done:Record<string,boolean>}>(this.load());
  doneMap = computed(()=>this.state().done);
  private load(){ try { return JSON.parse(localStorage.getItem(KEY)||'{"done":{}}'); } catch { return {done:{}}; } }
  private save(s:{done:Record<string,boolean>}){ this.state.set(s); try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch{} }
  isDone(id:string){ return !!this.state().done[id]; }
  toggle(id:string){ const s={done:{...this.state().done}}; s.done[id]=!s.done[id]; this.save(s); }
  markDone(id:string){ if(this.isDone(id)) return; const s={done:{...this.state().done}}; s.done[id]=true; this.save(s); }
  reset(){ this.save({done:{}}); }
  countDone(ids:string[]){ return ids.filter(id=>this.isDone(id)).length; }
  pct(ids:string[]){ return ids.length?Math.round(this.countDone(ids)/ids.length*100):0; }
}

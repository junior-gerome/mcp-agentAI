import { TestBed } from '@angular/core/testing';
import { ProgressService } from './progress.service';

describe('ProgressService', () => {
  let service: ProgressService;

  beforeEach(() => {
    localStorage.removeItem('mcp-academy-v1');
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProgressService);
    service.reset();
  });

  it('should start with no completed lessons', () => {
    expect(service.isDone('m1-l1')).toBeFalse();
    expect(service.countDone(['m1-l1', 'm1-l2'])).toBe(0);
    expect(service.pct(['m1-l1', 'm1-l2'])).toBe(0);
  });

  it('should toggle and mark lessons as done', () => {
    service.toggle('m1-l1');
    expect(service.isDone('m1-l1')).toBeTrue();

    service.markDone('m1-l2');
    expect(service.countDone(['m1-l1', 'm1-l2'])).toBe(2);
    expect(service.pct(['m1-l1', 'm1-l2'])).toBe(100);

    service.toggle('m1-l1');
    expect(service.isDone('m1-l1')).toBeFalse();
    expect(service.pct(['m1-l1', 'm1-l2'])).toBe(50);
  });

  it('should reset all progress', () => {
    service.markDone('m1-l1');
    expect(service.isDone('m1-l1')).toBeTrue();
    service.reset();
    expect(service.isDone('m1-l1')).toBeFalse();
  });
});

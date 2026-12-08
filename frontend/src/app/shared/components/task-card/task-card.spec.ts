import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Task } from '../../../core/models/models';
import { TaskCard } from './task-card';

const TASK: Task = {
  id: 7,
  title: 'Water the plants',
  description: null,
  priority: 'HIGH',
  dueDate: null,
  status: 'TODO',
  completedAt: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  userId: 1,
  assigneeName: 'Sahar',
  createdBy: 2,
  createdByName: 'Amine',
  project: { id: 3, name: 'Club website', ownerId: 2 },
  category: { id: 1, name: 'Home', color: '#A6E4CC' },
};

describe('TaskCard', () => {
  let fixture: ComponentFixture<TaskCard>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCard);
    fixture.componentRef.setInput('task', TASK); // @Input requis
    el = fixture.nativeElement;
  });

  /** Applique les changements d'entrées et attend le rendu (application zoneless). */
  async function render(inputs: Record<string, unknown> = {}): Promise<void> {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
  }

  it('shows the title, the label, the priority and the project', async () => {
    await render();
    expect(el.querySelector('.title')?.textContent).toContain('Water the plants');
    expect(el.textContent).toContain('Home');
    expect(el.textContent).toContain('High');
    expect(el.textContent).toContain('Club website');
  });

  it('emits (toggle) with the task when the check button is clicked', async () => {
    await render();
    const toggled: Task[] = [];
    fixture.componentInstance.toggle.subscribe((t) => toggled.push(t));

    el.querySelector<HTMLButtonElement>('button.check')!.click();

    expect(toggled).toEqual([TASK]);
  });

  it('emits (remove) when the delete button is clicked', async () => {
    await render();
    let removed: Task | undefined;
    fixture.componentInstance.remove.subscribe((t) => (removed = t));

    el.querySelector<HTMLButtonElement>('[aria-label="Delete task"]')!.click();

    expect(removed?.id).toBe(7);
  });

  it('hides the edit and delete actions when not allowed', async () => {
    await render({ canEdit: false, canDelete: false });
    expect(el.querySelector('[aria-label="Edit task"]')).toBeNull();
    expect(el.querySelector('[aria-label="Delete task"]')).toBeNull();
  });

  it('shows Accept / Decline in proposal mode, with the sender', async () => {
    await render({ mode: 'proposal' });
    expect(el.querySelector('button.check')).toBeNull();
    expect(el.textContent).toContain('from Amine');

    let accepted: Task | undefined;
    fixture.componentInstance.accept.subscribe((t) => (accepted = t));
    const accept = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Accept'))!;
    accept.click();

    expect(accepted?.id).toBe(7);
  });

  it('marks a done task with a crossed style', async () => {
    await render({ task: { ...TASK, status: 'DONE' } });
    expect(el.querySelector('.task')?.classList).toContain('task--done');
    expect(el.querySelector('button.check')?.getAttribute('aria-pressed')).toBe('true');
  });
});

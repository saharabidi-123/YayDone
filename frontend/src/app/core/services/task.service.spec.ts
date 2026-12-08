import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Task } from '../models/models';
import { todayKey } from '../utils/dates';
import { TaskService, sortTasks } from './task.service';

/** Fabrique une tâche de test (seuls les champs utiles sont à préciser). */
function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 1,
    title: 'Task',
    description: null,
    priority: 'MEDIUM',
    dueDate: null,
    status: 'TODO',
    completedAt: null,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    userId: 1,
    assigneeName: 'Sahar',
    createdBy: 1,
    createdByName: 'Sahar',
    project: null,
    category: null,
    ...overrides,
  };
}

describe('TaskService', () => {
  let service: TaskService;
  let http: HttpTestingController;

  beforeEach(() => {
    // Utilisateur connecté (jeton factice sans date d'expiration)
    localStorage.setItem('yaydone.token', `x.${btoa('{}')}.y`);
    localStorage.setItem('yaydone.user', JSON.stringify({ id: 1, name: 'Sahar', email: 's@test.dev', createdAt: '' }));

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(TaskService);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick(); // exécute les effects du constructeur
  });

  afterEach(() => {
    http.verify(); // aucune requête inattendue
    localStorage.clear();
  });

  /** Charge une liste de tâches via load() en répondant aux deux requêtes GET. */
  function loadWith(tasks: Task[], proposals: Task[] = []): void {
    service.load();
    http.expectOne('/api/tasks').flush(tasks);
    http.expectOne('/api/tasks/proposals').flush(proposals);
  }

  it('loads the to-do list and the proposals with GET requests', () => {
    loadWith([makeTask({ id: 1 }), makeTask({ id: 2, status: 'DONE' })], [makeTask({ id: 9, status: 'PROPOSED' })]);

    expect(service.tasks().length).toBe(2);
    expect(service.todo().map((t) => t.id)).toEqual([1]);
    expect(service.done().map((t) => t.id)).toEqual([2]);
    expect(service.proposalCount()).toBe(1);
    expect(service.loaded()).toBe(true);
  });

  it('computes today progress from tasks due today', () => {
    const today = todayKey();
    loadWith([
      makeTask({ id: 1, dueDate: today }),
      makeTask({ id: 2, dueDate: today, status: 'DONE', completedAt: new Date().toISOString() }),
      makeTask({ id: 3, dueDate: '2099-01-01' }),
    ]);

    expect(service.todayTasks().length).toBe(2);
    expect(service.todayDoneCount()).toBe(1);
    expect(service.todayProgress()).toBe(50);
  });

  it('lists overdue tasks', () => {
    loadWith([makeTask({ id: 1, dueDate: '2000-01-01' }), makeTask({ id: 2, dueDate: '2099-01-01' })]);
    expect(service.overdue().map((t) => t.id)).toEqual([1]);
    expect(service.upcoming().map((t) => t.id)).toEqual([2]);
  });

  it('creates a task with POST and adds it to the list', () => {
    loadWith([]);
    service.create({ title: 'New one' }).subscribe();

    const req = http.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'New one' });
    req.flush(makeTask({ id: 5, title: 'New one' }));

    expect(service.tasks().map((t) => t.title)).toEqual(['New one']);
  });

  it('deletes a task with DELETE and removes it from the list', () => {
    loadWith([makeTask({ id: 1 }), makeTask({ id: 2 })]);
    service.delete(1).subscribe();

    const req = http.expectOne('/api/tasks/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(service.tasks().map((t) => t.id)).toEqual([2]);
  });

  it('toggles a task optimistically, then rolls back if the API fails', () => {
    const task = makeTask({ id: 1 });
    loadWith([task]);

    service.toggle(task);
    // l'écran est mis à jour avant la réponse de l'API
    expect(service.done().length).toBe(1);

    const req = http.expectOne('/api/tasks/1/status');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'DONE' });
    req.flush({ message: 'Oops' }, { status: 500, statusText: 'Server Error' });

    expect(service.done().length).toBe(0);
    expect(service.todo().length).toBe(1);
  });

  it('removes a proposal from the inbox once accepted', () => {
    const proposal = makeTask({ id: 9, status: 'PROPOSED' });
    loadWith([], [proposal]);

    service.accept(proposal).subscribe();
    http.expectOne('/api/tasks/9/status').flush({ ...proposal, status: 'TODO' });

    expect(service.proposals().length).toBe(0);
    expect(service.todo().map((t) => t.id)).toEqual([9]);
  });
});

describe('sortTasks', () => {
  it('puts unfinished tasks first, then the closest due date, then the highest priority', () => {
    const sorted = sortTasks([
      makeTask({ id: 1, status: 'DONE' }),
      makeTask({ id: 2, dueDate: null, priority: 'HIGH' }),
      makeTask({ id: 3, dueDate: '2030-05-02' }),
      makeTask({ id: 4, dueDate: '2030-05-01', priority: 'LOW' }),
      makeTask({ id: 5, dueDate: '2030-05-01', priority: 'HIGH' }),
    ]);
    expect(sorted.map((t) => t.id)).toEqual([5, 4, 3, 2, 1]);
  });
});

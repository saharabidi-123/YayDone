// Types des données échangées avec l'API REST (mêmes noms de champs que les réponses JSON).

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

/**
 * - SUGGESTED : idée d'un membre, en attente du propriétaire du projet
 * - PROPOSED  : proposée à l'utilisateur, en attente de son acceptation
 * - TODO / DONE : dans la to-do list
 * - REFUSED   : refusée
 */
export type TaskStatus = 'SUGGESTED' | 'PROPOSED' | 'TODO' | 'DONE' | 'REFUSED';

export interface CategoryRef {
  id: number;
  name: string;
  color: string;
}

export interface ProjectRef {
  id: number;
  name: string;
  ownerId: number;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: Priority;
  dueDate: string | null; // "AAAA-MM-JJ"
  status: TaskStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  userId: number | null;
  assigneeName: string | null;
  createdBy: number;
  createdByName: string;
  project: ProjectRef | null;
  category: CategoryRef | null;
}

/** Données envoyées pour créer / modifier une tâche. */
export interface TaskInput {
  title: string;
  description?: string | null;
  priority?: Priority;
  dueDate?: string | null;
  categoryId?: number | null;
}

export interface Category extends CategoryRef {
  taskCount: number;
  createdAt: string;
}

export interface CategoryInput {
  name: string;
  color: string;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  ownerId: number;
  ownerName: string;
  isOwner: boolean;
  acceptedCount: number;
  doneCount: number;
  progress: number;
  pendingProposalCount: number;
  pendingSuggestionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail extends Project {
  tasks: Task[];
}

export interface ProjectInput {
  name: string;
  description?: string | null;
}

/** Proposer une tâche : contenu de la tâche + email du destinataire. */
export interface ProposeTaskInput extends Omit<TaskInput, 'categoryId'> {
  assigneeEmail: string;
}

/** Format des erreurs renvoyées par l'API. */
export interface ApiError {
  message: string;
  details?: string[];
}

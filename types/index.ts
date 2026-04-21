export type ProjectStatus = "active" | "archived";

export type TaskStatus = "todo" | "in_progress" | "done";

export type TaskPriority = "low" | "medium" | "high";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  stack: string | null;
  deadline: Date | null;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    tasks: number;
    decisions: number;
    prds: number;
  };
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  createdAt: Date;
  updatedAt: Date;
  projectId: string;
}

export interface Decision {
  id: string;
  title: string;
  context: string | null;
  decision: string;
  alternatives: string | null;
  consequences: string | null;
  createdAt: Date;
  projectId: string;
}

export interface Prd {
  id: string;
  brief: string;
  content: string;
  createdAt: Date;
  projectId: string;
}

// API response shapes
export interface ApiError {
  error: string;
}

export interface TasksByStatus {
  todo: Task[];
  in_progress: Task[];
  done: Task[];
}

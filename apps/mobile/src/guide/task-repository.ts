import type { TaskDefinition } from '@/guide/types';

import blinkit from '@/guide/tasks/blinkit-doodh.json';
import whatsapp from '@/guide/tasks/whatsapp-video-call.json';
import youtube from '@/guide/tasks/youtube-bhajan.json';

const TASKS: TaskDefinition[] = [
  youtube as TaskDefinition,
  whatsapp as TaskDefinition,
  blinkit as TaskDefinition,
];

export function getTaskById(id: string): TaskDefinition | undefined {
  return TASKS.find((t) => t.id === id);
}

export function listTasks(): TaskDefinition[] {
  return TASKS;
}
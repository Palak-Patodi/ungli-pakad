import { findTarget, screenMatchesSignature } from '@/guide/match-selector';
import type { TaskDefinition, TreeNodeLike } from '@/guide/types';

export type StepEngineState = {
  taskId: string;
  stepIndex: number;
  reprompts: number;
  wrongTaps: number;
  status: 'active' | 'completed' | 'blocked' | 'stopped' | 'lost';
};

export type StepGuidance = {
  stepKey: string;
  instructionHi: string;
  instructionHiSimple: string;
  target: TreeNodeLike | null;
  selectorFailed: boolean;
};

export function createStepEngine(task: TaskDefinition): StepEngineState {
  return {
    taskId: task.id,
    stepIndex: 0,
    reprompts: 0,
    wrongTaps: 0,
    status: 'active',
  };
}

export function currentGuidance(
  task: TaskDefinition,
  state: StepEngineState,
  nodes: TreeNodeLike[],
): StepGuidance | null {
  if (state.status !== 'active') return null;
  const step = task.steps[state.stepIndex];
  if (!step) return null;
  const target = findTarget(nodes, step.selectors);
  return {
    stepKey: step.key,
    instructionHi: step.instructionHi,
    instructionHiSimple: step.instructionHiSimple,
    target,
    selectorFailed: target == null,
  };
}

export function onHesitation(state: StepEngineState): StepEngineState {
  return { ...state, reprompts: state.reprompts + 1 };
}

export function advanceOnCorrectTap(
  task: TaskDefinition,
  state: StepEngineState,
): StepEngineState {
  const next = state.stepIndex + 1;
  if (next >= task.steps.length) {
    return { ...state, stepIndex: next, status: 'completed' };
  }
  return { ...state, stepIndex: next, reprompts: 0 };
}

export function onWrongTap(state: StepEngineState): StepEngineState {
  return { ...state, wrongTaps: state.wrongTaps + 1 };
}

/** Resume at the first step whose screen signature matches, or mark lost. */
export function recoverFromScreen(
  task: TaskDefinition,
  state: StepEngineState,
  nodes: TreeNodeLike[],
): StepEngineState {
  for (let i = 0; i < task.steps.length; i++) {
    const step = task.steps[i];
    if (step && screenMatchesSignature(nodes, step.screenSignature)) {
      return { ...state, stepIndex: i, status: 'active', reprompts: 0 };
    }
  }
  return { ...state, status: 'lost' };
}

export function stopEngine(state: StepEngineState): StepEngineState {
  return { ...state, status: 'stopped' };
}

export function blockEngine(state: StepEngineState): StepEngineState {
  return { ...state, status: 'blocked' };
}
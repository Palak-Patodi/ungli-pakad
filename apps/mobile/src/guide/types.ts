export type Selector =
  | { type: 'resourceId'; value: string }
  | { type: 'text'; values: string[] }
  | { type: 'contentDescription'; values: string[] };

export type TaskStep = {
  key: string;
  screenSignature: string[];
  selectors: Selector[];
  instructionHi: string;
  instructionHiSimple: string;
};

export type TaskDefinition = {
  id: string;
  version: number;
  appPackage: string;
  titleHi: string;
  minAppVersion?: string;
  steps: TaskStep[];
};

export type TreeNodeLike = {
  text?: string | null;
  contentDescription?: string | null;
  viewId?: string | null;
  clickable?: boolean;
  bounds?: { left: number; top: number; right: number; bottom: number };
};
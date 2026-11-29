export type UngliGuideModuleEvents = {
  onStopPressed: (params: { source: string }) => void;
  onVolumeKill: (params: { heldMs: number }) => void;
  onAccessibilityEvent: (params: Record<string, unknown>) => void;
};

export type TreeBounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type TreeNode = {
  depth: number;
  className: string | null;
  text: string | null;
  contentDescription: string | null;
  viewId: string | null;
  clickable: boolean;
  enabled: boolean;
  focused: boolean;
  packageName: string | null;
  bounds: TreeBounds;
};

export type AccessibilityDump = {
  capturedAtMs: number;
  dumpMs: number;
  toJsMs?: number;
  nodeCount: number;
  packageName: string | null;
  nodes: TreeNode[];
  lastEvent?: {
    type: number | null;
    packageName: string | null;
    atMs: number;
  };
};
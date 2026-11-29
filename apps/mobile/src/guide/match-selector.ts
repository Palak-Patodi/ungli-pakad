import type { Selector, TreeNodeLike } from '@/guide/types';

function norm(s: string | null | undefined): string {
  return (s ?? '').trim().toLowerCase();
}

export function nodeMatchesSelector(node: TreeNodeLike, selector: Selector): boolean {
  switch (selector.type) {
    case 'resourceId':
      return norm(node.viewId) === norm(selector.value) || (node.viewId ?? '').endsWith('/' + selector.value);
    case 'text':
      return selector.values.some((v) => norm(node.text) === norm(v) || norm(node.text).includes(norm(v)));
    case 'contentDescription':
      return selector.values.some(
        (v) =>
          norm(node.contentDescription) === norm(v) ||
          norm(node.contentDescription).includes(norm(v)),
      );
    default:
      return false;
  }
}

/** Prefer clickable matches; never invent a target if none match. */
export function findTarget(
  nodes: TreeNodeLike[],
  selectors: Selector[],
): TreeNodeLike | null {
  for (const selector of selectors) {
    const matches = nodes.filter((n) => nodeMatchesSelector(n, selector));
    if (matches.length === 0) continue;
    const clickable = matches.find((n) => n.clickable);
    return clickable ?? matches[0] ?? null;
  }
  return null;
}

export function screenMatchesSignature(nodes: TreeNodeLike[], signature: string[]): boolean {
  if (signature.length === 0) return true;
  const blob = nodes
    .map((n) => `${n.text ?? ''} ${n.contentDescription ?? ''} ${n.viewId ?? ''}`)
    .join(' ')
    .toLowerCase();
  return signature.every((token) => blob.includes(token.toLowerCase()));
}
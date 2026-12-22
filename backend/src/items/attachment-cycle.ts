export interface Attachment {
  parentItemId: number;
  childItemId: number;
}

/**
 * Whether the attachments let an item end up hanging, directly or through others, on itself.
 * That would allow chains of any length, which no real aircraft has.
 */
export function hasCycle(attachments: Attachment[]): boolean {
  const children = new Map<number, number[]>();
  for (const { parentItemId, childItemId } of attachments) {
    children.set(parentItemId, [
      ...(children.get(parentItemId) ?? []),
      childItemId,
    ]);
  }

  const finished = new Set<number>();
  const onPath = new Set<number>();
  const reachesItself = (id: number): boolean => {
    if (onPath.has(id)) {
      return true;
    }
    if (finished.has(id)) {
      return false;
    }
    onPath.add(id);
    const found = (children.get(id) ?? []).some(reachesItself);
    onPath.delete(id);
    finished.add(id);
    return found;
  };
  return [...children.keys()].some(reachesItself);
}

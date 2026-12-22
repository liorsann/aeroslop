import { isolate } from '../common/isolate.js';
import { ItemType } from '../items/item-type.js';
import { ItemView } from '../items/item-view.js';
import { ChainDto, NodeDto } from './chain.dto.js';

/** Something in a chain that cannot be hung that way on the real aircraft. */
export interface Problem {
  stationId: number;
  index: number;
  message: string;
}

/**
 * Checks that the chains make sense on their own, before looking at what the items are: at most
 * one chain per station, and indexes that run 0, 1, 2… without gaps or repeats.
 */
export function structureError(chains: ChainDto[]): string | null {
  const stationIds = chains.map((chain) => chain.stationId);
  if (new Set(stationIds).size !== stationIds.length) {
    return 'אותה תחנה מופיעה יותר מפעם אחת';
  }
  for (const { nodes } of chains) {
    const indexes = nodes.map((node) => node.index).sort((a, b) => a - b);
    if (new Set(indexes).size !== indexes.length) {
      return 'יש שני מטענים עם אותו אינדקס באותה תחנה';
    }
    if (indexes.some((index, position) => index !== position)) {
      return 'האינדקסים של המטענים בתחנה אינם רצופים';
    }
  }
  return null;
}

/**
 * Checks that every item fits what it hangs on. Expects nodes sorted by index and items that exist.
 *
 * The site only offers items that fit, so for a new configuration this finds nothing. It matters
 * for requests that bypass the site, and for saved configurations whose items were edited since.
 */
export function findProblems(
  chains: ChainDto[],
  items: Map<number, ItemView>,
): Problem[] {
  return chains.flatMap(({ stationId, nodes }) =>
    nodes.flatMap((node, index) => {
      const item = items.get(node.itemId)!;
      const parentNode = nodes[index - 1] as NodeDto | undefined;
      const messages = parentNode
        ? attachmentProblems(
            node,
            item,
            parentNode,
            items.get(parentNode.itemId)!,
          )
        : stationProblems(node, item, stationId);
      return [...messages, ...fuelProblems(node, item)].map((message) => ({
        stationId,
        index,
        message,
      }));
    }),
  );
}

function stationProblems(
  node: NodeDto,
  item: ItemView,
  stationId: number,
): string[] {
  const messages: string[] = [];
  if (!item.stationIds.includes(stationId)) {
    messages.push(`${isolate(item.name)} לא מתאים לתחנה הזאת`);
  }
  if (node.numOfItems > 1) {
    messages.push('אפשר לחבר לתחנה רק מטען אחד');
  }
  return messages;
}

function attachmentProblems(
  node: NodeDto,
  item: ItemView,
  parentNode: NodeDto,
  parent: ItemView,
): string[] {
  if (!parent.childItemIds.includes(item.id)) {
    return [`אי אפשר לחבר ${isolate(item.name)} אל ${isolate(parent.name)}`];
  }
  const messages: string[] = [];
  if (node.numOfItems > (parent.maxItems ?? 0)) {
    messages.push(
      `${isolate(parent.name)} יכול לשאת עד ${parent.maxItems} מטענים`,
    );
  }
  if (parentNode.numOfItems > 1) {
    // Otherwise it would be unclear which of the carriers holds the item.
    messages.push(`אפשר לחבר מטען רק אל ${isolate(parent.name)} בודד`);
  }
  return messages;
}

function fuelProblems(node: NodeDto, item: ItemView): string[] {
  if (item.type !== ItemType.FuelTank) {
    return node.fuelWeight === null
      ? []
      : [`${isolate(item.name)} לא מכיל דלק`];
  }
  const messages: string[] = [];
  if (node.fuelWeight === null) {
    messages.push(`חסרה כמות הדלק של ${isolate(item.name)}`);
  } else if (node.fuelWeight > item.fullWeightOfFuel!) {
    messages.push(
      `${isolate(item.name)} יכול להכיל עד ${isolate(`${item.fullWeightOfFuel} lb`)} דלק`,
    );
  }
  if (node.numOfItems > 1) {
    messages.push('כל בידון צריך להופיע בנפרד');
  }
  return messages;
}

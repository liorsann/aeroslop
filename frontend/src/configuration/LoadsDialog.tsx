import { Box, Button, HStack, Separator, Stack, Text } from '@chakra-ui/react';
import { LuTrash2 } from 'react-icons/lu';
import type { Item } from '../api/types';
import { useCatalog } from '../catalogContext';
import { ItemGlyph } from '../items/ItemGlyph';
import { ItemSummary } from '../items/ItemSummary';
import { useAppDispatch, useAppSelector } from '../store/store';
import { AppDialog } from '../ui/AppDialog';
import { dialogClosed, dialogOpened } from '../ui/dialogSlice';
import { canCarry, fuelLevel, maxQuantity, newNode } from './chains';
import {
  nodeAttached,
  nodeRemoved,
  numOfItemsChanged,
} from './configurationSlice';
import { FuelSlider } from './FuelSlider';
import { ItemPicker } from './ItemPicker';
import { QuantityInput } from './QuantityInput';

interface Props {
  stationId: number;
  /** The item that was clicked, or null when the station itself was clicked. */
  parentIndex: number | null;
}

/** Opens on a click on the aircraft: shows what was clicked and offers what can hang on it. */
export function LoadsDialog({ stationId, parentIndex }: Props) {
  const { stationById, itemById, activeItems } = useCatalog();
  const dispatch = useAppDispatch();
  const nodes = useAppSelector(
    ({ configuration }) =>
      configuration.chains.find((chain) => chain.stationId === stationId)
        ?.nodes,
  );
  const close = () => dispatch(dialogClosed());

  const stationName = `תחנה ${stationById.get(stationId)!.name}`;
  const parentNode = parentIndex === null ? undefined : nodes?.[parentIndex];
  const parent = parentNode ? itemById.get(parentNode.itemId)! : null;
  const childIndex = parentIndex === null ? 0 : parentIndex + 1;
  const canHang = !parentNode || canCarry(parentNode, parent!);
  const fitting = activeItems.filter((item) =>
    parent
      ? parent.childItemIds.includes(item.id)
      : item.stationIds.includes(stationId),
  );

  const pick = (item: Item, numOfItems: number) => {
    const node = newNode(item, numOfItems);
    dispatch(nodeAttached({ stationId, index: childIndex, node }));
    // Carry on with the new item if there is more to do with it.
    const hasNextStep = canCarry(node, item) || item.type === 'fuelTank';
    dispatch(
      hasNextStep
        ? dialogOpened({ type: 'loads', stationId, parentIndex: childIndex })
        : dialogClosed(),
    );
  };

  return (
    <AppDialog
      title={
        parent ? (
          <>
            <bdi>{parent.name}</bdi> · {stationName}
          </>
        ) : (
          stationName
        )
      }
      onClose={close}
    >
      <Stack gap="4">
        {parentNode && (
          <NodeDetails
            stationId={stationId}
            index={parentIndex!}
            onRemoved={close}
          />
        )}
        {parentNode && canHang && <Separator />}
        {canHang && (
          <Stack gap="3">
            <Text fontWeight="600">
              {nodes?.[childIndex]
                ? 'החלפת מה שתלוי כאן'
                : parent
                  ? 'מה אפשר לתלות עליו'
                  : 'מה אפשר לתלות על התחנה'}
            </Text>
            <ItemPicker
              // A new list needs a clean search.
              key={childIndex}
              items={fitting}
              parent={parent}
              currentItemId={nodes?.[childIndex]?.itemId ?? null}
              onPick={pick}
            />
          </Stack>
        )}
      </Stack>
    </AppDialog>
  );
}

/** The clicked item itself: how many, how much fuel, and a way to take it off. */
function NodeDetails({
  stationId,
  index,
  onRemoved,
}: {
  stationId: number;
  index: number;
  onRemoved: () => void;
}) {
  const { itemById } = useCatalog();
  const dispatch = useAppDispatch();
  const nodes = useAppSelector(
    ({ configuration }) =>
      configuration.chains.find((chain) => chain.stationId === stationId)!
        .nodes,
  );
  const node = nodes[index]!;
  const item = itemById.get(node.itemId)!;
  const parentNode = nodes[index - 1];
  const parent = parentNode ? itemById.get(parentNode.itemId)! : null;
  const hasSomethingBelow = index < nodes.length - 1;
  const max = maxQuantity(item, parent, hasSomethingBelow);

  return (
    <Stack gap="4">
      <HStack gap="3">
        <Box w="72px" flexShrink="0">
          <ItemGlyph
            item={item}
            quantity={node.numOfItems}
            fuelLevel={fuelLevel(node.fuelWeight, item)}
          />
        </Box>
        <ItemSummary item={item} />
      </HStack>
      {item.isDeleted && (
        <Text fontSize="sm" color="ink.muted">
          המטען הזה נמחק מהמאגר. הוא נשאר בתצורה הזאת, אבל אי אפשר להוסיף אותו
          שוב.
        </Text>
      )}
      {(max > 1 || node.numOfItems > 1) && (
        <HStack justify="space-between">
          <Text fontWeight="500">כמות</Text>
          <QuantityInput
            value={node.numOfItems}
            max={max}
            onChange={(numOfItems) =>
              dispatch(numOfItemsChanged({ stationId, index, numOfItems }))
            }
          />
        </HStack>
      )}
      {node.fuelWeight !== null && (
        <FuelSlider
          label="דלק בבידון"
          stationId={stationId}
          index={index}
          node={node}
        />
      )}
      <Button
        size="sm"
        variant="outline"
        colorPalette="red"
        alignSelf="start"
        onClick={() => {
          dispatch(nodeRemoved({ stationId, index }));
          onRemoved();
        }}
      >
        <LuTrash2 />
        {hasSomethingBelow ? 'הסרה עם כל מה שתלוי עליו' : 'הסרה מהמטוס'}
      </Button>
    </Stack>
  );
}

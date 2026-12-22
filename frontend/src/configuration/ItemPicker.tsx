import { Box, Button, HStack, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { LuCheck } from 'react-icons/lu';
import type { Item } from '../api/types';
import { ItemFilterBar } from '../items/ItemFilterBar';
import { ItemGlyph } from '../items/ItemGlyph';
import { ItemSummary } from '../items/ItemSummary';
import { useItemFilter } from '../items/useItemFilter';
import { maxQuantity } from './chains';
import { QuantityInput } from './QuantityInput';

interface Props {
  /** Only items that fit. */
  items: Item[];
  /** The carrier the item will hang on, or null for a station. */
  parent: Item | null;
  currentItemId: number | null;
  onPick: (item: Item, numOfItems: number) => void;
}

export function ItemPicker({ items, parent, currentItemId, onPick }: Props) {
  const filter = useItemFilter(items);
  const [quantity, setQuantity] = useState(1);

  if (items.length === 0) {
    return (
      <Text color="ink.muted">
        אין במאגר מטענים שמתאימים לכאן. אפשר להוסיף מטען חדש דרך ״מאגר מטענים״.
      </Text>
    );
  }
  return (
    <Stack gap="3">
      <ItemFilterBar filter={filter} />
      {parent && (parent.maxItems ?? 1) > 1 && (
        <HStack gap="3">
          <Text fontSize="sm">כמה להוסיף</Text>
          <QuantityInput
            value={quantity}
            max={parent.maxItems!}
            onChange={setQuantity}
          />
        </HStack>
      )}
      <Stack as="ul" listStyleType="none" gap="1.5">
        {filter.matches.map((item) => (
          <li key={item.id}>
            <Button
              variant="outline"
              w="full"
              h="auto"
              py="2"
              px="3"
              fontWeight="400"
              borderColor={item.id === currentItemId ? 'brand.solid' : 'line'}
              onClick={() =>
                onPick(item, Math.min(quantity, maxQuantity(item, parent)))
              }
            >
              <Box w="56px" flexShrink="0">
                <ItemGlyph item={item} />
              </Box>
              <ItemSummary item={item} />
              {item.id === currentItemId && (
                <Box as={LuCheck} color="brand.fg" aria-label="מותקן עכשיו" />
              )}
            </Button>
          </li>
        ))}
      </Stack>
      {filter.matches.length === 0 && (
        <Text color="ink.muted">אין מטענים שמתאימים לחיפוש</Text>
      )}
    </Stack>
  );
}

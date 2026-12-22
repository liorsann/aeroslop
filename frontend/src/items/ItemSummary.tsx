import { Box, HStack, Text } from '@chakra-ui/react';
import type { Item } from '../api/types';
import { useCatalog } from '../catalogContext';
import { formatWeight } from '../ui/format';

/** Name, labels and weight of an item in a list. */
export function ItemSummary({ item }: { item: Item }) {
  const { labelById } = useCatalog();
  const labels = item.labelIds.map((id) => labelById.get(id)!.name);
  return (
    <HStack flex="1" minW="0" justify="space-between" gap="3">
      <Box minW="0" textAlign="start">
        <Text fontWeight="500" truncate>
          <bdi>{item.name}</bdi>
        </Text>
        <Text fontSize="xs" color="ink.muted" truncate>
          <bdi>{labels.join(' · ')}</bdi>
        </Text>
      </Box>
      <Box textAlign="end" flexShrink="0" fontSize="sm">
        <Text>{formatWeight(item.weight)}</Text>
        {item.fullWeightOfFuel !== null && (
          <Text fontSize="xs" color="ink.muted">
            + עד {formatWeight(item.fullWeightOfFuel)} דלק
          </Text>
        )}
      </Box>
    </HStack>
  );
}

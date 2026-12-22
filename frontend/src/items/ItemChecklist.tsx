import { Box, Checkbox, Stack, Text } from '@chakra-ui/react';
import type { Item } from '../api/types';
import { ItemFilterBar } from './ItemFilterBar';
import { useItemFilter } from './useItemFilter';

interface Props {
  items: Item[];
  selected: number[];
  onChange: (selected: number[]) => void;
}

/** Chooses several items out of a long list. */
export function ItemChecklist({ items, selected, onChange }: Props) {
  const filter = useItemFilter(items);
  return (
    <Stack
      gap="2"
      borderWidth="1px"
      borderColor="line"
      rounded="md"
      p="3"
      w="full"
    >
      <ItemFilterBar filter={filter} />
      <Box maxH="180px" overflowY="auto">
        {filter.matches.map((item) => (
          <Checkbox.Root
            key={item.id}
            size="sm"
            colorPalette="brand"
            display="flex"
            py="1"
            checked={selected.includes(item.id)}
            onCheckedChange={({ checked }) =>
              onChange(
                checked === true
                  ? [...selected, item.id]
                  : selected.filter((id) => id !== item.id),
              )
            }
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>
              <bdi>{item.name}</bdi>
            </Checkbox.Label>
          </Checkbox.Root>
        ))}
        {filter.matches.length === 0 && (
          <Text fontSize="sm" color="ink.muted">
            אין מטענים שמתאימים לחיפוש
          </Text>
        )}
      </Box>
      <Text fontSize="xs" color="ink.muted">
        נבחרו {selected.length}
      </Text>
    </Stack>
  );
}

import { Input, InputGroup, Stack } from '@chakra-ui/react';
import { LuSearch } from 'react-icons/lu';
import { ChipGroup } from '../ui/ChipGroup';
import type { ItemFilter } from './useItemFilter';

export function ItemFilterBar({ filter }: { filter: ItemFilter }) {
  return (
    <Stack gap="2">
      <InputGroup startElement={<LuSearch />}>
        <Input
          type="search"
          size="sm"
          placeholder="חיפוש לפי שם"
          aria-label="חיפוש מטען לפי שם"
          value={filter.search}
          onChange={(event) => filter.setSearch(event.target.value)}
        />
      </InputGroup>
      <ChipGroup
        label="סינון לפי תגיות"
        options={filter.labels}
        selected={filter.labelIds}
        onChange={filter.setLabelIds}
      />
    </Stack>
  );
}

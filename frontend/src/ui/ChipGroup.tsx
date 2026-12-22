import { Button, HStack } from '@chakra-ui/react';

interface Props {
  label: string;
  options: { id: number; name: string }[];
  selected: number[];
  onChange: (selected: number[]) => void;
}

/** Small on/off buttons for choosing several options out of a few. */
export function ChipGroup({ label, options, selected, onChange }: Props) {
  return (
    <HStack role="group" aria-label={label} wrap="wrap" gap="1.5">
      {options.map(({ id, name }) => {
        const isSelected = selected.includes(id);
        return (
          <Button
            key={id}
            size="2xs"
            rounded="full"
            px="2.5"
            colorPalette="brand"
            variant={isSelected ? 'solid' : 'outline'}
            aria-pressed={isSelected}
            onClick={() =>
              onChange(
                isSelected
                  ? selected.filter((other) => other !== id)
                  : [...selected, id],
              )
            }
          >
            <bdi>{name}</bdi>
          </Button>
        );
      })}
    </HStack>
  );
}

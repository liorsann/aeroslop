import { HStack, Slider } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { formatWeight } from './format';

interface Props {
  label: ReactNode;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

/** Chooses a weight between 0 and a maximum, in lb. */
export function ValueSlider({ label, value, max, onChange }: Props) {
  return (
    <Slider.Root
      size="sm"
      colorPalette="brand"
      min={0}
      max={max}
      step={1}
      disabled={max === 0}
      value={[value]}
      onValueChange={({ value: [next = 0] }) =>
        // The slider stops at whole numbers, but the maximum itself has to be reachable.
        onChange(next >= Math.floor(max) ? max : next)
      }
      getAriaValueText={({ value: current }) => formatWeight(current)}
    >
      <HStack justify="space-between" align="baseline">
        <Slider.Label fontWeight="500">{label}</Slider.Label>
        <span>{formatWeight(value)}</span>
      </HStack>
      <Slider.Control>
        <Slider.Track>
          <Slider.Range />
        </Slider.Track>
        <Slider.Thumbs />
      </Slider.Control>
    </Slider.Root>
  );
}

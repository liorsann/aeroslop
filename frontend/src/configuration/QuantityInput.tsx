import { HStack, IconButton, Text } from '@chakra-ui/react';
import { LuMinus, LuPlus } from 'react-icons/lu';

interface Props {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

/** Plus and minus buttons, so that an impossible quantity cannot be typed in. */
export function QuantityInput({ value, max, onChange }: Props) {
  return (
    <HStack role="group" aria-label="כמות" gap="2">
      <IconButton
        size="xs"
        variant="outline"
        aria-label="הפחתת הכמות"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <LuMinus />
      </IconButton>
      <Text minW="6" textAlign="center" fontWeight="600" aria-live="polite">
        {value}
      </Text>
      <IconButton
        size="xs"
        variant="outline"
        aria-label="הגדלת הכמות"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <LuPlus />
      </IconButton>
      <Text fontSize="sm" color="ink.muted">
        מתוך {max}
      </Text>
    </HStack>
  );
}

import { Box, HStack, Text } from '@chakra-ui/react';
import type { Asymmetry } from '../api/types';
import { formatNumber } from '../ui/format';

interface Props {
  asymmetry: Asymmetry;
  /** The largest asymmetry that is allowed, on either side. */
  limit: number;
}

/** How far past the limit the scale still shows. */
const RANGE = 1.5;

/** Shows which side is heavier, and by how much of what is allowed. Left is left on the aircraft. */
export function BalanceScale({ asymmetry, limit }: Props) {
  const { value, heavySide } = asymmetry;
  const signed = heavySide === 'LEFT' ? -value : value;
  const position = (moment: number) =>
    `${50 + 50 * Math.max(-1, Math.min(1, moment / (limit * RANGE)))}%`;
  const isExceeded = value > limit;

  return (
    <Box dir="ltr" aria-hidden="true">
      <Box position="relative" h="26px">
        <Box
          position="absolute"
          insetInline="0"
          top="10px"
          h="8px"
          rounded="full"
          bg="red.200"
        />
        <Box
          position="absolute"
          top="10px"
          h="8px"
          left={position(-limit)}
          right={position(-limit)}
          bg="brand.200"
        />
        <Box
          position="absolute"
          top="6px"
          h="16px"
          w="2px"
          left="50%"
          ms="-1px"
          bg="ink"
        />
        <Box
          position="absolute"
          top="3px"
          left={position(signed)}
          boxSize="22px"
          ms="-11px"
          rounded="full"
          bg={isExceeded ? 'red.600' : 'brand.solid'}
          borderWidth="3px"
          borderColor="white"
          boxShadow="0 1px 3px rgb(0 0 0 / 0.35)"
          transition="left 200ms ease-out"
        />
      </Box>
      <Box position="relative" h="18px" fontSize="xs" color="ink.muted">
        {[-limit, 0, limit].map((moment) => (
          <Text
            key={moment}
            position="absolute"
            left={position(moment)}
            transform="translateX(-50%)"
          >
            {formatNumber(Math.abs(moment))}
          </Text>
        ))}
      </Box>
      <HStack justify="space-between" fontSize="xs" color="ink.muted" mt="0.5">
        <Text>שמאל</Text>
        <Text>ימין</Text>
      </HStack>
    </Box>
  );
}

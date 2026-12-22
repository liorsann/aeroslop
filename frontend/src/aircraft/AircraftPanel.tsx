import { Box, Button, HStack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { LuEraser, LuScale } from 'react-icons/lu';
import { useArrangeMutation, withoutIndexes } from '../api/api';
import { errorMessage } from '../api/errorMessage';
import type { Summary } from '../api/types';
import {
  chainsReplaced,
  configurationCleared,
} from '../configuration/configurationSlice';
import { useAppDispatch, useAppSelector } from '../store/store';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { formatMoment } from '../ui/format';
import { toaster } from '../ui/toaster';
import { AircraftView } from './AircraftView';

export function AircraftPanel({ summary }: { summary: Summary | undefined }) {
  const dispatch = useAppDispatch();
  const chains = useAppSelector(({ configuration }) => configuration.chains);
  const [arrange, { isLoading }] = useArrangeMutation();
  const [isClearing, setIsClearing] = useState(false);
  const isEmpty = chains.length === 0;

  const arrangeLoads = async () => {
    const result = await arrange(chains);
    if (result.error) {
      toaster.error({
        title: 'הסידור לא הצליח',
        description: errorMessage(result.error),
      });
      return;
    }
    const { movedLoads, asymmetry, chains: arranged } = result.data;
    if (movedLoads === 0) {
      toaster.info({
        title: 'זה כבר הסידור המאוזן ביותר',
        description: `אסימטריה: ${formatMoment(asymmetry.value)}`,
      });
      return;
    }
    dispatch(chainsReplaced(withoutIndexes(arranged)));
    toaster.success({
      title:
        movedLoads === 1
          ? 'מטען אחד עבר תחנה'
          : `${movedLoads} מטענים עברו תחנה`,
      description: `האסימטריה עכשיו: ${formatMoment(asymmetry.value)}`,
      duration: 10_000,
      action: {
        label: 'ביטול',
        onClick: () => dispatch(chainsReplaced(chains)),
      },
    });
  };

  return (
    <Box as="section" className="panel" display="flex" flexDirection="column">
      <HStack justify="space-between" p="3" ps="4" gap="3" wrap="wrap">
        <Text fontSize="sm" color="ink.muted">
          מבט מאחור. לחצו על תחנה או על מטען כדי להוסיף, לשנות או להסיר.
        </Text>
        <HStack gap="2">
          <Button
            size="sm"
            variant="ghost"
            disabled={isEmpty}
            onClick={() => setIsClearing(true)}
          >
            <LuEraser /> ניקוי המטוס
          </Button>
          <Button
            size="sm"
            variant="surface"
            colorPalette="brand"
            disabled={isEmpty}
            loading={isLoading}
            onClick={() => void arrangeLoads()}
          >
            <LuScale /> סידור מאוזן
          </Button>
        </HStack>
      </HStack>
      <AircraftView problems={summary?.problems ?? []} />
      {isClearing && (
        <ConfirmDialog
          title="לנקות את המטוס?"
          description="כל המטענים יוסרו מהמסך. תצורות ששמרתם לא ישתנו."
          confirmLabel="ניקוי"
          onCancel={() => setIsClearing(false)}
          onConfirm={() => {
            dispatch(configurationCleared());
            setIsClearing(false);
          }}
        />
      )}
    </Box>
  );
}

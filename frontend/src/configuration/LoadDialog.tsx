import {
  Box,
  Button,
  HStack,
  IconButton,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { LuTrash2 } from 'react-icons/lu';
import {
  useDeleteConfigurationMutation,
  useGetConfigurationsQuery,
  useLazyGetConfigurationQuery,
  withoutIndexes,
} from '../api/api';
import { errorMessage } from '../api/errorMessage';
import type { ConfigurationSummary } from '../api/types';
import { useAppDispatch, useAppSelector } from '../store/store';
import { AppDialog } from '../ui/AppDialog';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { dialogClosed } from '../ui/dialogSlice';
import { ErrorAlert } from '../ui/ErrorAlert';
import { formatDate, isolate } from '../ui/format';
import { toaster } from '../ui/toaster';
import { configurationLoaded, savedCopyForgotten } from './configurationSlice';

type Question = {
  type: 'load' | 'delete';
  configuration: ConfigurationSummary;
};

export function LoadDialog() {
  const dispatch = useAppDispatch();
  const { id: currentId, hasUnsavedChanges } = useAppSelector(
    ({ configuration }) => configuration,
  );
  const list = useGetConfigurationsQuery();
  const [fetchOne, loading] = useLazyGetConfigurationQuery();
  const [remove, removing] = useDeleteConfigurationMutation();
  const [question, setQuestion] = useState<Question | null>(null);
  const error = list.error ?? loading.error ?? removing.error;

  const load = async ({ id }: ConfigurationSummary) => {
    setQuestion(null);
    const { data } = await fetchOne(id);
    if (data) {
      dispatch(
        configurationLoaded({ ...data, chains: withoutIndexes(data.chains) }),
      );
      dispatch(dialogClosed());
    }
  };

  const removeOne = async ({ id, name }: ConfigurationSummary) => {
    const result = await remove(id);
    setQuestion(null);
    if (!result.error) {
      if (id === currentId) {
        dispatch(savedCopyForgotten());
      }
      toaster.success({ title: `התצורה ${isolate(name)} נמחקה` });
    }
  };

  return (
    <AppDialog
      title="התצורות השמורות שלי"
      onClose={() => dispatch(dialogClosed())}
    >
      <Stack gap="3">
        {error && <ErrorAlert>{errorMessage(error)}</ErrorAlert>}
        {list.isLoading && <Spinner alignSelf="center" aria-label="טוען" />}
        {list.data?.length === 0 && (
          <Text color="ink.muted">
            עוד לא שמרתם תצורות. הוסיפו מטענים למטוס ולחצו על ״שמירה״.
          </Text>
        )}
        <Stack as="ul" listStyleType="none" gap="1.5">
          {list.data?.map((configuration) => (
            <HStack as="li" key={configuration.id}>
              <Button
                flex="1"
                minW="0"
                h="auto"
                py="2"
                variant="outline"
                justifyContent="space-between"
                fontWeight="400"
                borderColor={
                  configuration.id === currentId ? 'brand.solid' : 'line'
                }
                onClick={() =>
                  hasUnsavedChanges
                    ? setQuestion({ type: 'load', configuration })
                    : void load(configuration)
                }
              >
                <Text fontWeight="500" truncate>
                  <bdi>{configuration.name}</bdi>
                </Text>
                <Box fontSize="xs" color="ink.muted">
                  {formatDate(configuration.updatedAt)}
                </Box>
              </Button>
              <IconButton
                variant="ghost"
                colorPalette="red"
                aria-label={`מחיקת ${configuration.name}`}
                onClick={() => setQuestion({ type: 'delete', configuration })}
              >
                <LuTrash2 />
              </IconButton>
            </HStack>
          ))}
        </Stack>
      </Stack>
      {question?.type === 'load' && (
        <ConfirmDialog
          title="יש שינויים שלא נשמרו"
          description={`טעינת ${isolate(question.configuration.name)} תחליף את המטענים שעל המסך.`}
          confirmLabel="טעינה בכל זאת"
          onCancel={() => setQuestion(null)}
          onConfirm={() => void load(question.configuration)}
        />
      )}
      {question?.type === 'delete' && (
        <ConfirmDialog
          title="למחוק את התצורה?"
          description={`${isolate(question.configuration.name)} תימחק לתמיד.`}
          confirmLabel="מחיקה"
          isLoading={removing.isLoading}
          onCancel={() => setQuestion(null)}
          onConfirm={() => void removeOne(question.configuration)}
        />
      )}
    </AppDialog>
  );
}

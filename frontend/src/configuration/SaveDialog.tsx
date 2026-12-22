import { Button, Field, HStack, Input, Stack, Text } from '@chakra-ui/react';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import {
  useCreateConfigurationMutation,
  useUpdateConfigurationMutation,
  withoutIndexes,
} from '../api/api';
import { errorMessage } from '../api/errorMessage';
import { useAppDispatch, useAppSelector } from '../store/store';
import { AppDialog } from '../ui/AppDialog';
import { dialogClosed } from '../ui/dialogSlice';
import { ErrorAlert } from '../ui/ErrorAlert';
import { isolate } from '../ui/format';
import { toaster } from '../ui/toaster';
import { configurationLoaded } from './configurationSlice';

const nameSchema = z
  .string()
  .trim()
  .min(1, 'צריך לתת לתצורה שם')
  .max(100, 'השם ארוך מ-100 תווים');

/** Saves what is on the screen, over the configuration it was loaded from or as a new one. */
export function SaveDialog() {
  const dispatch = useAppDispatch();
  const current = useAppSelector(({ configuration }) => configuration);
  const [name, setName] = useState(current.name ?? '');
  const [nameError, setNameError] = useState<string>();
  const [create, createState] = useCreateConfigurationMutation();
  const [update, updateState] = useUpdateConfigurationMutation();
  const error = createState.error ?? updateState.error;

  const save = async (id: number | null) => {
    const parsed = nameSchema.safeParse(name);
    setNameError(parsed.error?.issues[0]?.message);
    if (!parsed.success) {
      return;
    }
    createState.reset();
    updateState.reset();
    const body = { name: parsed.data, chains: current.chains };
    const result = await (id === null ? create(body) : update({ id, ...body }));
    if (result.error) {
      return;
    }
    dispatch(
      configurationLoaded({
        ...result.data,
        chains: withoutIndexes(result.data.chains),
      }),
    );
    dispatch(dialogClosed());
    toaster.success({ title: `התצורה ${isolate(parsed.data)} נשמרה` });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void save(current.id);
  };

  return (
    <AppDialog
      size="sm"
      title="שמירת התצורה"
      onClose={() => dispatch(dialogClosed())}
    >
      <form noValidate onSubmit={submit}>
        <Stack gap="4">
          <Field.Root invalid={!!nameError}>
            <Field.Label>שם התצורה</Field.Label>
            <Input
              dir="auto"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Field.ErrorText>{nameError}</Field.ErrorText>
          </Field.Root>
          {current.id !== null && (
            <Text fontSize="sm" color="ink.muted">
              עדכון ישנה את התצורה <bdi>{current.name}</bdi> ששמורה אצלכם.
            </Text>
          )}
          {error && <ErrorAlert>{errorMessage(error)}</ErrorAlert>}
          <HStack>
            <Button
              type="submit"
              colorPalette="brand"
              loading={
                current.id === null
                  ? createState.isLoading
                  : updateState.isLoading
              }
            >
              {current.id === null ? 'שמירה' : 'עדכון'}
            </Button>
            {current.id !== null && (
              <Button
                variant="outline"
                loading={createState.isLoading}
                onClick={() => void save(null)}
              >
                שמירה כתצורה חדשה
              </Button>
            )}
          </HStack>
        </Stack>
      </form>
    </AppDialog>
  );
}

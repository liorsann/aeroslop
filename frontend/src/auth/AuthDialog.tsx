import { Button, Field, Input, Stack, Text } from '@chakra-ui/react';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import { useLoginMutation, useRegisterMutation } from '../api/api';
import { errorMessage } from '../api/errorMessage';
import { useAppDispatch } from '../store/store';
import { AppDialog } from '../ui/AppDialog';
import {
  dialogClosed,
  dialogOpened,
  type DialogState,
} from '../ui/dialogSlice';
import { ErrorAlert } from '../ui/ErrorAlert';
import { credentialsSchema } from './credentialsSchema';

type Next = Extract<DialogState, { type: 'auth' }>['next'];

const REASON: Record<NonNullable<Next>, string> = {
  save: 'כדי לשמור תצורה צריך להתחבר. המטענים שעל המסך יישארו.',
  load: 'כדי לראות את התצורות השמורות שלכם צריך להתחבר.',
  catalog: 'כדי לשנות את מאגר המטענים צריך להתחבר.',
};

interface Props {
  /** The dialog the user was on the way to. */
  next?: Next;
}

export function AuthDialog({ next }: Props) {
  const dispatch = useAppDispatch();
  const [isNewUser, setIsNewUser] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    username?: string[];
    password?: string[];
  }>({});
  const [login, loginState] = useLoginMutation();
  const [register, registerState] = useRegisterMutation();
  const { error, isLoading } = isNewUser ? registerState : loginState;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const credentials = credentialsSchema.safeParse({ username, password });
    if (!credentials.success) {
      setErrors(z.flattenError(credentials.error).fieldErrors);
      return;
    }
    setErrors({});
    const send = isNewUser ? register : login;
    const result = await send(credentials.data);
    if (!result.error) {
      dispatch(next ? dialogOpened({ type: next }) : dialogClosed());
    }
  };

  return (
    <AppDialog
      size="sm"
      title={isNewUser ? 'הרשמה' : 'התחברות'}
      onClose={() => dispatch(dialogClosed())}
    >
      <form noValidate onSubmit={(event) => void submit(event)}>
        <Stack gap="4">
          {next && <Text color="ink.muted">{REASON[next]}</Text>}
          <Field.Root invalid={!!errors.username}>
            <Field.Label>שם משתמש</Field.Label>
            <Input
              autoComplete="username"
              dir="auto"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
            <Field.ErrorText>{errors.username?.[0]}</Field.ErrorText>
          </Field.Root>
          <Field.Root invalid={!!errors.password}>
            <Field.Label>סיסמה</Field.Label>
            <Input
              type="password"
              autoComplete={isNewUser ? 'new-password' : 'current-password'}
              dir="auto"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <Field.ErrorText>{errors.password?.[0]}</Field.ErrorText>
          </Field.Root>
          {error && <ErrorAlert>{errorMessage(error)}</ErrorAlert>}
          <Button type="submit" colorPalette="brand" loading={isLoading}>
            {isNewUser ? 'הרשמה' : 'התחברות'}
          </Button>
          <Button
            variant="plain"
            size="sm"
            onClick={() => {
              setIsNewUser(!isNewUser);
              setErrors({});
            }}
          >
            {isNewUser ? 'יש לי כבר משתמש' : 'אין לי עדיין משתמש'}
          </Button>
        </Stack>
      </form>
    </AppDialog>
  );
}

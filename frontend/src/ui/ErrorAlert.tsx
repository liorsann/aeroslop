import { Alert } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export function ErrorAlert({ children }: { children: ReactNode }) {
  return (
    <Alert.Root status="error" size="sm">
      <Alert.Indicator />
      <Alert.Content>{children}</Alert.Content>
    </Alert.Root>
  );
}

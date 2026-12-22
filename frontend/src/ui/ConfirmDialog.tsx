import { Button, Dialog, Portal, Text } from '@chakra-ui/react';

interface Props {
  title: string;
  description: string;
  confirmLabel: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asked before something that cannot be undone. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  isLoading,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Dialog.Root
      open
      role="alertdialog"
      size="xs"
      placement="center"
      onOpenChange={({ open }) => !open && onCancel()}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text>{description}</Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="outline" onClick={onCancel}>
                ביטול
              </Button>
              <Button
                colorPalette="red"
                loading={isLoading}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

import { Box, Button, HStack, IconButton, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useDeleteItemMutation } from '../api/api';
import { errorMessage } from '../api/errorMessage';
import type { Item } from '../api/types';
import { useUser } from '../auth/useSession';
import { useCatalog } from '../catalogContext';
import { useAppDispatch } from '../store/store';
import { AppDialog } from '../ui/AppDialog';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { dialogClosed, dialogOpened } from '../ui/dialogSlice';
import { isolate } from '../ui/format';
import { toaster } from '../ui/toaster';
import { ItemFilterBar } from './ItemFilterBar';
import { ItemForm } from './ItemForm';
import { ItemGlyph } from './ItemGlyph';
import { ItemSummary } from './ItemSummary';
import { useItemFilter } from './useItemFilter';

/** Manages the items everyone chooses from. Anyone can look; changing requires logging in. */
export function CatalogDialog() {
  const dispatch = useAppDispatch();
  const { activeItems } = useCatalog();
  const user = useUser();
  const filter = useItemFilter(activeItems);
  const [remove, { isLoading }] = useDeleteItemMutation();
  const [edited, setEdited] = useState<Item | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<Item | null>(null);

  const close = () => dispatch(dialogClosed());

  if (edited) {
    return (
      <AppDialog
        size="lg"
        title={
          edited === 'new' ? (
            'מטען חדש'
          ) : (
            <>
              עריכת <bdi>{edited.name}</bdi>
            </>
          )
        }
        onClose={close}
      >
        <ItemForm
          item={edited === 'new' ? null : edited}
          onDone={() => setEdited(null)}
        />
      </AppDialog>
    );
  }

  const removeItem = async (item: Item) => {
    const result = await remove(item.id);
    setToDelete(null);
    toaster.create(
      result.error
        ? {
            type: 'error',
            title: 'המחיקה לא הצליחה',
            description: errorMessage(result.error),
          }
        : { type: 'success', title: `${isolate(item.name)} נמחק מהמאגר` },
    );
  };

  return (
    <AppDialog size="lg" title="מאגר מטענים" onClose={close}>
      <Stack gap="4">
        {user ? (
          <Button
            alignSelf="start"
            size="sm"
            colorPalette="brand"
            onClick={() => setEdited('new')}
          >
            <LuPlus /> מטען חדש
          </Button>
        ) : (
          <HStack justify="space-between" bg="brand.subtle" rounded="md" p="3">
            <Text fontSize="sm">
              המאגר משותף לכולם, ולכן צריך להתחבר כדי לשנות אותו.
            </Text>
            <Button
              size="xs"
              colorPalette="brand"
              onClick={() =>
                dispatch(dialogOpened({ type: 'auth', next: 'catalog' }))
              }
            >
              התחברות
            </Button>
          </HStack>
        )}
        <ItemFilterBar filter={filter} />
        <Stack as="ul" listStyleType="none" gap="0">
          {filter.matches.map((item) => (
            <HStack
              as="li"
              key={item.id}
              gap="3"
              py="2"
              borderBottomWidth="1px"
              borderColor="line"
            >
              <Box w="56px" flexShrink="0">
                <ItemGlyph item={item} />
              </Box>
              <ItemSummary item={item} />
              {user && (
                <HStack gap="0">
                  <IconButton
                    size="sm"
                    variant="ghost"
                    aria-label={`עריכת ${item.name}`}
                    onClick={() => setEdited(item)}
                  >
                    <LuPencil />
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    colorPalette="red"
                    aria-label={`מחיקת ${item.name}`}
                    onClick={() => setToDelete(item)}
                  >
                    <LuTrash2 />
                  </IconButton>
                </HStack>
              )}
            </HStack>
          ))}
        </Stack>
        {filter.matches.length === 0 && (
          <Text color="ink.muted">אין מטענים שמתאימים לחיפוש</Text>
        )}
      </Stack>
      {toDelete && (
        <ConfirmDialog
          title="למחוק את המטען מהמאגר?"
          description={`${isolate(toDelete.name)} יישאר בתצורות שכבר משתמשות בו, אבל אי אפשר יהיה להוסיף אותו לתצורות חדשות.`}
          confirmLabel="מחיקה"
          isLoading={isLoading}
          onCancel={() => setToDelete(null)}
          onConfirm={() => void removeItem(toDelete)}
        />
      )}
    </AppDialog>
  );
}

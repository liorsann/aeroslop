import { Badge, Button, HStack, Text } from '@chakra-ui/react';
import { LuFolderOpen, LuLogOut, LuPackage, LuSave } from 'react-icons/lu';
import { useLogoutMutation } from './api/api';
import { errorMessage } from './api/errorMessage';
import { useUser } from './auth/useSession';
import { useCatalog } from './catalogContext';
import { savedCopyForgotten } from './configuration/configurationSlice';
import { useAppDispatch, useAppSelector } from './store/store';
import { dialogOpened } from './ui/dialogSlice';
import { toaster } from './ui/toaster';

export function Header() {
  const dispatch = useAppDispatch();
  const { aircraft } = useCatalog();
  const user = useUser();
  const { name, chains, hasUnsavedChanges } = useAppSelector(
    ({ configuration }) => configuration,
  );
  const [logout, { isLoading }] = useLogoutMutation();

  const openForUser = (type: 'save' | 'load') =>
    dispatch(dialogOpened(user ? { type } : { type: 'auth', next: type }));

  const logOut = async () => {
    const result = await logout();
    if (result.error) {
      toaster.error({ title: errorMessage(result.error) });
    } else {
      dispatch(savedCopyForgotten());
    }
  };

  return (
    <HStack
      as="header"
      px="4"
      py="2"
      gap="4"
      wrap="wrap"
      bg="brand.solid"
      color="white"
    >
      <HStack gap="2.5" align="baseline">
        <Text as="h1" fontSize="xl" fontWeight="600" dir="ltr">
          AeroBalance
        </Text>
        <Text fontSize="sm" color="brand.200" dir="ltr">
          {aircraft.name}
        </Text>
      </HStack>
      <HStack flex="1" minW="0" gap="2">
        <Text truncate>
          <bdi>{name ?? 'תצורה חדשה'}</bdi>
        </Text>
        {hasUnsavedChanges && (
          <Badge size="sm" colorPalette="orange">
            לא נשמר
          </Badge>
        )}
      </HStack>
      <HStack gap="1" wrap="wrap" colorPalette="brand">
        <HeaderButton
          onClick={() => dispatch(dialogOpened({ type: 'catalog' }))}
        >
          <LuPackage /> מאגר מטענים
        </HeaderButton>
        <HeaderButton onClick={() => openForUser('load')}>
          <LuFolderOpen /> תצורות שמורות
        </HeaderButton>
        <HeaderButton
          disabled={chains.length === 0}
          onClick={() => openForUser('save')}
        >
          <LuSave /> שמירה
        </HeaderButton>
      </HStack>
      {user ? (
        <HStack gap="1">
          <Text fontSize="sm">
            <bdi>{user.username}</bdi>
          </Text>
          <HeaderButton loading={isLoading} onClick={() => void logOut()}>
            <LuLogOut /> יציאה
          </HeaderButton>
        </HStack>
      ) : (
        <Button
          size="sm"
          bg="white"
          color="brand.700"
          _hover={{ bg: 'brand.100' }}
          onClick={() => dispatch(dialogOpened({ type: 'auth' }))}
        >
          התחברות
        </Button>
      )}
    </HStack>
  );
}

function HeaderButton(props: React.ComponentProps<typeof Button>) {
  return (
    <Button
      size="sm"
      variant="ghost"
      color="white"
      _hover={{ bg: 'brand.600' }}
      {...props}
    />
  );
}

import {
  Button,
  Field,
  HStack,
  Input,
  NativeSelect,
  SimpleGrid,
  Stack,
} from '@chakra-ui/react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { z } from 'zod';
import { useCreateItemMutation, useUpdateItemMutation } from '../api/api';
import { errorMessage } from '../api/errorMessage';
import type { Item, ItemType } from '../api/types';
import { useCatalog } from '../catalogContext';
import { ChipGroup } from '../ui/ChipGroup';
import { ErrorAlert } from '../ui/ErrorAlert';
import { isolate } from '../ui/format';
import { toaster } from '../ui/toaster';
import { ItemChecklist } from './ItemChecklist';
import { type ItemFormValues, itemSchema, toFormValues } from './itemSchema';
import { ITEM_TYPE_NAMES } from './itemTypes';

interface Props {
  /** The item to edit, or null to add a new one. */
  item: Item | null;
  onDone: () => void;
}

export function ItemForm({ item, onDone }: Props) {
  const { stations, labels, activeItems } = useCatalog();
  const [values, setValues] = useState(() =>
    toFormValues(item, (id) => activeItems.some((active) => active.id === id)),
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof ItemFormValues, string[]>>
  >({});
  const [create, createState] = useCreateItemMutation();
  const [update, updateState] = useUpdateItemMutation();
  const error = createState.error ?? updateState.error;

  const set =
    <K extends keyof ItemFormValues>(key: K) =>
    (value: ItemFormValues[K]) =>
      setValues((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = itemSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setErrors({});
    const { type, ...fields } = parsed.data;
    const result = await (item
      ? update({ id: item.id, fields })
      : create({ type, ...fields }));
    if (!result.error) {
      toaster.success({ title: `${isolate(fields.name)} נשמר במאגר` });
      onDone();
    }
  };

  const others = activeItems.filter((other) => other.id !== item?.id);

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <Stack gap="5">
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <FormField label="שם" error={errors.name}>
            <Input
              dir="auto"
              value={values.name}
              onChange={(event) => set('name')(event.target.value)}
            />
          </FormField>
          <FormField
            label="סוג"
            help={item ? 'אי אפשר לשנות את הסוג של מטען קיים' : undefined}
          >
            <NativeSelect.Root disabled={item !== null}>
              <NativeSelect.Field
                value={values.type}
                onChange={(event) =>
                  set('type')(event.target.value as ItemType)
                }
              >
                {Object.entries(ITEM_TYPE_NAMES).map(([type, name]) => (
                  <option key={type} value={type}>
                    {name}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </FormField>
          <FormField
            label={
              values.type === 'fuelTank' ? 'משקל ריק (lb)' : 'משקל יחידה (lb)'
            }
            error={errors.weight}
          >
            <NumberField value={values.weight} onChange={set('weight')} />
          </FormField>
          {values.type === 'fuelTank' && (
            <FormField
              label="משקל הדלק במיכל מלא (lb)"
              error={errors.fullWeightOfFuel}
            >
              <NumberField
                value={values.fullWeightOfFuel}
                onChange={set('fullWeightOfFuel')}
              />
            </FormField>
          )}
          {values.type === 'itemCarrier' && (
            <FormField label="כמה מטענים הוא נושא" error={errors.maxItems}>
              <NumberField value={values.maxItems} onChange={set('maxItems')} />
            </FormField>
          )}
        </SimpleGrid>

        <FormField label="תגיות" help="התגיות משמשות לסינון המטענים" isGroup>
          <ChipGroup
            label="תגיות"
            options={labels}
            selected={values.labelIds}
            onChange={set('labelIds')}
          />
        </FormField>
        <FormField
          label="תחנות שהוא מתחבר אליהן ישירות"
          error={errors.stationIds}
          isGroup
        >
          <div dir="ltr">
            <ChipGroup
              label="תחנות"
              options={stations}
              selected={values.stationIds}
              onChange={set('stationIds')}
            />
          </div>
        </FormField>
        <FormField label="נושאי מטען שהוא מתחבר אליהם" isGroup>
          <ItemChecklist
            items={others.filter((other) => other.type === 'itemCarrier')}
            selected={values.parentItemIds}
            onChange={set('parentItemIds')}
          />
        </FormField>
        {values.type === 'itemCarrier' && (
          <FormField label="מטענים שמתחברים אליו" isGroup>
            <ItemChecklist
              items={others}
              selected={values.childItemIds}
              onChange={set('childItemIds')}
            />
          </FormField>
        )}

        {error && <ErrorAlert>{errorMessage(error)}</ErrorAlert>}
        <HStack>
          <Button
            type="submit"
            colorPalette="brand"
            loading={createState.isLoading || updateState.isLoading}
          >
            {item ? 'שמירת השינויים' : 'הוספה למאגר'}
          </Button>
          <Button variant="outline" onClick={onDone}>
            ביטול
          </Button>
        </HStack>
      </Stack>
    </form>
  );
}

function FormField({
  label,
  help,
  error,
  isGroup,
  children,
}: {
  label: string;
  help?: string;
  error?: string[];
  /** The field is a group of controls, so its label does not belong to a single input. */
  isGroup?: boolean;
  children: ReactNode;
}) {
  return (
    <Field.Root invalid={!!error}>
      <Field.Label asChild={isGroup}>
        {isGroup ? <span>{label}</span> : label}
      </Field.Label>
      {children}
      {help && <Field.HelperText>{help}</Field.HelperText>}
      <Field.ErrorText>{error?.[0]}</Field.ErrorText>
    </Field.Root>
  );
}

function NumberField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      inputMode="decimal"
      dir="ltr"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

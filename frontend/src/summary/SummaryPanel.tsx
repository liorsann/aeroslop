import { Alert, Box, List, Separator, Stack, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { LuTriangleAlert } from 'react-icons/lu';
import { errorMessage } from '../api/errorMessage';
import type { Asymmetry } from '../api/types';
import { useCatalog } from '../catalogContext';
import { fuelOnBoard } from '../configuration/chains';
import { fuelConsumedChanged } from '../configuration/configurationSlice';
import { FuelSlider } from '../configuration/FuelSlider';
import { useAppDispatch, useAppSelector } from '../store/store';
import { ErrorAlert } from '../ui/ErrorAlert';
import { formatMoment, formatWeight } from '../ui/format';
import { ValueSlider } from '../ui/ValueSlider';
import { BalanceScale } from './BalanceScale';
import { useFuelConsumed, type useSummary } from './useSummary';

const HEAVY_SIDE: Record<Asymmetry['heavySide'], string> = {
  LEFT: 'צד שמאל כבד יותר',
  RIGHT: 'צד ימין כבד יותר',
  NONE: 'המטוס מאוזן',
};

interface Props {
  query: ReturnType<typeof useSummary>;
}

/** Weight, asymmetry and landing weight of what is currently on the aircraft. */
export function SummaryPanel({ query: { data: summary, error } }: Props) {
  const { aircraft } = useCatalog();
  const dispatch = useAppDispatch();
  const chains = useAppSelector(({ configuration }) => configuration.chains);
  const fuelConsumed = useFuelConsumed();

  return (
    <Stack as="section" className="panel" p="4" gap="4" overflowY="auto">
      {error && <ErrorAlert>{errorMessage(error)}</ErrorAlert>}
      {summary && !error && (
        <>
          {summary.problems.length > 0 && <Problems summary={summary} />}
          <Figure
            title="משקל כולל לפני נחיתה"
            value={formatWeight(summary.totalWeight)}
            warning={
              summary.totalWeight > aircraft.maxTotalWeight &&
              `מעל המשקל המותר, ${formatWeight(aircraft.maxTotalWeight)}`
            }
          >
            מתוכם {formatWeight(summary.loadsWeight)} על התחנות
          </Figure>
          <Separator />
          <Stack gap="2">
            <Figure
              title="אסימטריה"
              value={formatMoment(summary.asymmetry.value)}
              warning={
                summary.asymmetry.value > aircraft.maxAsymmetry &&
                `מעל האסימטריה המותרת, ${formatMoment(aircraft.maxAsymmetry)}`
              }
            >
              {HEAVY_SIDE[summary.asymmetry.heavySide]}
            </Figure>
            <BalanceScale
              asymmetry={summary.asymmetry}
              limit={aircraft.maxAsymmetry}
            />
          </Stack>
          <Separator />
          <Figure
            title="משקל אחרי נחיתה"
            value={formatWeight(summary.landingWeight)}
          />
        </>
      )}
      <ValueSlider
        label="צריכת דלק בטיסה"
        value={fuelConsumed}
        max={fuelOnBoard(aircraft, chains)}
        onChange={(value) => dispatch(fuelConsumedChanged(value))}
      />
      <Tanks />
    </Stack>
  );
}

function Figure({
  title,
  value,
  warning,
  children,
}: {
  title: string;
  value: string;
  warning?: string | false;
  children?: ReactNode;
}) {
  return (
    <Box role="group" aria-label={title}>
      <Text fontSize="sm" color="ink.muted">
        {title}
      </Text>
      <Text
        fontSize="2xl"
        fontWeight="600"
        lineHeight="1.25"
        color={warning ? 'red.700' : undefined}
      >
        {value}
      </Text>
      {warning && (
        <Text
          fontSize="sm"
          fontWeight="500"
          color="red.700"
          display="flex"
          alignItems="center"
          gap="1.5"
        >
          <LuTriangleAlert aria-hidden="true" /> {warning}
        </Text>
      )}
      {children && <Text fontSize="sm">{children}</Text>}
    </Box>
  );
}

/** Tanks can be adjusted here too, where the effect on the figures is visible right away. */
function Tanks() {
  const { itemById, stations } = useCatalog();
  const chains = useAppSelector(({ configuration }) => configuration.chains);
  const tanks = stations.flatMap(({ id: stationId, name }) =>
    (chains.find((chain) => chain.stationId === stationId)?.nodes ?? [])
      .map((node, index) => ({ stationId, name, node, index }))
      .filter(({ node }) => node.fuelWeight !== null),
  );
  if (tanks.length === 0) {
    return null;
  }
  return (
    <>
      <Separator />
      <Stack gap="4">
        <Text fontWeight="600">דלק בבידונים</Text>
        {tanks.map(({ stationId, name, node, index }) => (
          <FuelSlider
            key={stationId}
            label={
              <>
                תחנה {name} · <bdi>{itemById.get(node.itemId)!.name}</bdi>
              </>
            }
            stationId={stationId}
            index={index}
            node={node}
          />
        ))}
      </Stack>
    </>
  );
}

/** Possible only when an item was edited after the configuration that uses it was saved. */
function Problems({
  summary,
}: {
  summary: NonNullable<Props['query']['data']>;
}) {
  const { stationById } = useCatalog();
  return (
    <Alert.Root status="error" size="sm">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>יש בתצורה מטענים שלא מתאימים</Alert.Title>
        <List.Root variant="plain" fontSize="sm">
          {summary.problems.map(({ stationId, index, message }) => (
            <List.Item key={`${stationId}-${index}-${message}`}>
              תחנה {stationById.get(stationId)!.name}: {message}
            </List.Item>
          ))}
        </List.Root>
      </Alert.Content>
    </Alert.Root>
  );
}

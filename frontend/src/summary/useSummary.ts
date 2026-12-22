import { useEffect, useMemo, useState } from 'react';
import { useGetSummaryQuery } from '../api/api';
import { useCatalog } from '../catalogContext';
import { fuelOnBoard } from '../configuration/chains';
import { useAppSelector } from '../store/store';

/** Short enough to feel immediate, long enough not to send a request for every slider step. */
const DELAY_MS = 80;

/** The figures for what is on the screen, recalculated by the server after every change. */
export function useSummary() {
  const chains = useAppSelector(({ configuration }) => configuration.chains);
  const fuelConsumed = useFuelConsumed();
  const request = useDebounced(
    useMemo(() => ({ chains, fuelConsumed }), [chains, fuelConsumed]),
  );
  return useGetSummaryQuery(request);
}

/** What the user chose, limited to the fuel there is: taking a tank off can leave less than that. */
export function useFuelConsumed(): number {
  const { aircraft } = useCatalog();
  const { chains, fuelConsumed } = useAppSelector(
    ({ configuration }) => configuration,
  );
  return Math.min(fuelConsumed, fuelOnBoard(aircraft, chains));
}

function useDebounced<T>(value: T): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), DELAY_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return debounced;
}

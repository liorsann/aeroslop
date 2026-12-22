import type { ReactNode } from 'react';
import type { ChainNode } from '../api/types';
import { useCatalog } from '../catalogContext';
import { useAppDispatch } from '../store/store';
import { ValueSlider } from '../ui/ValueSlider';
import { fuelWeightChanged } from './configurationSlice';

interface Props {
  label: ReactNode;
  stationId: number;
  index: number;
  node: ChainNode;
}

/** Sets how much fuel there is in a tank, from empty to full. */
export function FuelSlider({ label, stationId, index, node }: Props) {
  const { itemById } = useCatalog();
  const dispatch = useAppDispatch();
  return (
    <ValueSlider
      label={label}
      value={node.fuelWeight ?? 0}
      max={itemById.get(node.itemId)!.fullWeightOfFuel ?? 0}
      onChange={(fuelWeight) =>
        dispatch(fuelWeightChanged({ stationId, index, fuelWeight }))
      }
    />
  );
}

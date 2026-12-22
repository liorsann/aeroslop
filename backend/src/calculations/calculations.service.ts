import { Injectable } from '@nestjs/common';
import { F16I } from '../catalog/aircraft.js';
import type { Problem } from '../chains/chain-rules.js';
import { ChainDto } from '../chains/chain.dto.js';
import { ChainsService } from '../chains/chains.service.js';
import { ItemView } from '../items/item-view.js';
import { CalcServerClient } from './calc-server.client.js';
import type {
  Asymmetry,
  LoadedItem,
  SummaryResponse,
} from './calc-server.types.js';

export interface SummaryView extends SummaryResponse {
  problems: Problem[];
}

export interface ArrangementView {
  chains: ChainDto[];
  asymmetry: Asymmetry;
  movedLoads: number;
}

/** Collects the data a calculation needs and passes it on. The arithmetic is all in calc-server. */
@Injectable()
export class CalculationsService {
  constructor(
    private readonly chains: ChainsService,
    private readonly calcServer: CalcServerClient,
  ) {}

  async summary(input: ChainDto[], fuelConsumed: number): Promise<SummaryView> {
    const { chains, items, stations, problems } =
      await this.chains.resolve(input);
    const distances = new Map(
      stations.map((station) => [station.id, station.distanceFromCenter]),
    );
    const summary = await this.calcServer.summary({
      aircraft: {
        emptyWeight: F16I.emptyWeight,
        internalFuel: F16I.internalFuel,
      },
      stations: chains.map((chain) => ({
        stationId: chain.stationId,
        distanceFromCenter: distances.get(chain.stationId)!,
        items: loadedItems(chain, items),
      })),
      fuelConsumed,
    });
    return { ...summary, problems };
  }

  /**
   * Moves whole chains between stations so that the aircraft is as balanced as it can be. A chain
   * stays in one piece, so what decides where it fits is the item that hangs on the station.
   */
  async arrange(input: ChainDto[]): Promise<ArrangementView> {
    const { chains, items, stations } = await this.chains.resolve(input);
    const { assignments, asymmetry, movedLoads } =
      await this.calcServer.arrangement({
        stations: stations.map(({ id, distanceFromCenter }) => ({
          stationId: id,
          distanceFromCenter,
        })),
        loads: chains.map((chain, loadId) => ({
          loadId,
          items: loadedItems(chain, items),
          currentStationId: chain.stationId,
          allowedStationIds: items.get(chain.nodes[0].itemId)!.stationIds,
        })),
      });
    return {
      chains: assignments.map(({ loadId, stationId }) => ({
        stationId,
        nodes: chains[loadId].nodes,
      })),
      asymmetry,
      movedLoads,
    };
  }
}

function loadedItems(
  chain: ChainDto,
  items: Map<number, ItemView>,
): LoadedItem[] {
  return chain.nodes.map(({ itemId, numOfItems, fuelWeight }) => ({
    unitWeight: items.get(itemId)!.weight,
    quantity: numOfItems,
    fuelWeight: fuelWeight ?? 0,
  }));
}

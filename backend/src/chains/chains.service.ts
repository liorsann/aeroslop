import { BadRequestException, Injectable } from '@nestjs/common';
import { Station } from '../database/models/index.js';
import { ItemView } from '../items/item-view.js';
import { ItemsService } from '../items/items.service.js';
import { findProblems, Problem, structureError } from './chain-rules.js';
import { ChainDto } from './chain.dto.js';

/** Chains whose stations and items are known to exist, with everything needed to work on them. */
export interface ResolvedChains {
  /** Nodes are sorted by index. */
  chains: ChainDto[];
  items: Map<number, ItemView>;
  /** All stations of the aircraft, from left to right. */
  stations: Station[];
  /** Items that do not fit where they are. Empty for a valid configuration. */
  problems: Problem[];
}

@Injectable()
export class ChainsService {
  constructor(private readonly items: ItemsService) {}

  /** Looks up what the chains refer to. Throws only if they make no sense at all. */
  async resolve(input: ChainDto[]): Promise<ResolvedChains> {
    const error = structureError(input);
    if (error) {
      throw new BadRequestException(error);
    }
    const chains = input.map(({ stationId, nodes }) => ({
      stationId,
      nodes: nodes.toSorted((a, b) => a.index - b.index),
    }));

    const itemIds = [
      ...new Set(chains.flatMap(({ nodes }) => nodes.map((n) => n.itemId))),
    ];
    const [views, stations] = await Promise.all([
      this.items.find(itemIds),
      Station.findAll({ order: ['position'] }),
    ]);
    const stationIds = new Set(stations.map(({ id }) => id));
    if (
      views.length !== itemIds.length ||
      chains.some(({ stationId }) => !stationIds.has(stationId))
    ) {
      throw new BadRequestException('התצורה מכילה מטען או תחנה שלא קיימים');
    }

    const items = new Map(views.map((view) => [view.id, view]));
    return { chains, items, stations, problems: findProblems(chains, items) };
  }
}

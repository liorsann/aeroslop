import { ChainDto } from '../chains/chain.dto.js';

export interface ConfigurationSummary {
  id: number;
  name: string;
  updatedAt: Date;
}

export interface ConfigurationView extends ConfigurationSummary {
  chains: ChainDto[];
}

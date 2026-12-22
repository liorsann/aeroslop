import { Ammunition } from './ammunition.model.js';
import { Chain } from './chain.model.js';
import { Configuration } from './configuration.model.js';
import { FuelTank } from './fuel-tank.model.js';
import { ItemCarrier } from './item-carrier.model.js';
import {
  ItemAttachment,
  ItemLabel,
  ItemStation,
} from './item-relations.model.js';
import { Item } from './item.model.js';
import { Label } from './label.model.js';
import { Node } from './node.model.js';
import { Station } from './station.model.js';
import { User } from './user.model.js';

export {
  Ammunition,
  Chain,
  Configuration,
  FuelTank,
  Item,
  ItemAttachment,
  ItemCarrier,
  ItemLabel,
  ItemStation,
  Label,
  Node,
  Station,
  User,
};

export const models = [
  User,
  Label,
  Station,
  Item,
  ItemCarrier,
  FuelTank,
  Ammunition,
  ItemLabel,
  ItemStation,
  ItemAttachment,
  Configuration,
  Chain,
  Node,
];

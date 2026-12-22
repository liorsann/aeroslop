import { Controller, Get } from '@nestjs/common';
import { Label, Station } from '../database/models/index.js';
import { type Aircraft, F16I } from './aircraft.js';

/** Fixed data the site needs in order to draw the aircraft. Nothing here can be changed by users. */
@Controller()
export class CatalogController {
  @Get('aircraft')
  getAircraft(): Aircraft {
    return F16I;
  }

  @Get('stations')
  getStations(): Promise<Station[]> {
    return Station.findAll({ order: ['position'] });
  }

  @Get('labels')
  getLabels(): Promise<Label[]> {
    return Label.findAll({ order: ['id'] });
  }
}

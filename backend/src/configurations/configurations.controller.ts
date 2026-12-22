import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, CurrentUser } from '../auth/auth.guard.js';
import type { SessionUser } from '../auth/auth.service.js';
import type {
  ConfigurationSummary,
  ConfigurationView,
} from './configuration-view.js';
import { ConfigurationsService } from './configurations.service.js';
import { SaveConfigurationDto } from './save-configuration.dto.js';

@Controller('configurations')
@UseGuards(AuthGuard)
export class ConfigurationsController {
  constructor(private readonly configurations: ConfigurationsService) {}

  @Get()
  findAll(@CurrentUser() user: SessionUser): Promise<ConfigurationSummary[]> {
    return this.configurations.findAll(user.id);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ConfigurationView> {
    return this.configurations.findOne(user.id, id);
  }

  @Post()
  create(
    @CurrentUser() user: SessionUser,
    @Body() dto: SaveConfigurationDto,
  ): Promise<ConfigurationView> {
    return this.configurations.create(user.id, dto);
  }

  @Put(':id')
  update(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SaveConfigurationDto,
  ): Promise<ConfigurationView> {
    return this.configurations.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    return this.configurations.remove(user.id, id);
  }
}

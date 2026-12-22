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
import { AuthGuard } from '../auth/auth.guard.js';
import { ItemView } from './item-view.js';
import { CreateItemDto, UpdateItemDto } from './item.dto.js';
import { ItemsService } from './items.service.js';

/** The items are shared by everyone, so changing them requires logging in. Reading does not. */
@Controller('items')
export class ItemsController {
  constructor(private readonly items: ItemsService) {}

  @Get()
  findAll(): Promise<ItemView[]> {
    return this.items.find();
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreateItemDto): Promise<ItemView> {
    return this.items.create(dto);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateItemDto,
  ): Promise<ItemView> {
    return this.items.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.items.remove(id);
  }
}

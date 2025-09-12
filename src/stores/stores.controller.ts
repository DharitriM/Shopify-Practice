// src/stores/stores.controller.ts
import { Controller, Post, Body, Get, Param, Patch } from '@nestjs/common';
import { StoresService } from './stores.service';
import { Store } from './store.entity';

@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Post()
  create(@Body() store: Partial<Store>) {
    return this.storesService.create(store);
  }

  @Get()
  list() {
    return this.storesService.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.storesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: Partial<Store>) {
    return this.storesService.update(id, data);
  }
}

import { Controller, Post, Body, Get, Param, Patch } from '@nestjs/common';
import { SellersService } from './sellers.service';
import { Seller } from './seller.entity';

@Controller('sellers')
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Post()
  create(@Body() body: Partial<Seller>) {
    return this.sellersService.create(body);
  }

  @Get()
  list() {
    return this.sellersService.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.sellersService.get(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: Partial<Seller>) {
    return this.sellersService.update(id, body);
  }
}

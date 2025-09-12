import { Controller, Post, Body, Get, Param, Delete } from '@nestjs/common';
import { CartsService } from './carts.service';

@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Post()
  create(@Body('storeId') storeId: string) {
    return this.cartsService.create(storeId);
  }

  @Post(':cartId/items')
  addItem(@Param('cartId') cartId: string, @Body() body: { storeProductId: string; quantity?: number }) {
    return this.cartsService.addItem(cartId, body.storeProductId, body.quantity ?? 1);
  }

  @Get(':cartId')
  get(@Param('cartId') cartId: string) {
    return this.cartsService.getCart(cartId);
  }

  @Delete('items/:itemId')
  removeItem(@Param('itemId') itemId: string) {
    return this.cartsService.removeItem(itemId);
  }
}

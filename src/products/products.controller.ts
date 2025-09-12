// src/products/products.controller.ts
import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductMasterDto } from './dto/create-product-master.dto';
import { CreateStoreProductDto } from './dto/create-store-product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post('master')
  createMaster(@Body() dto: CreateProductMasterDto) {
    return this.productsService.createProductMaster(dto);
  }

  @Get('master')
  listMasters() {
    return this.productsService.listProductMasters();
  }

  @Get(':masterId/comparison')
  comparison(@Param('masterId') masterId: string) {
    return this.productsService.listStoreProductsForMaster(masterId);
  }

  @Post('store')
  createStoreProduct(@Body() dto: CreateStoreProductDto) {
    return this.productsService.createStoreProduct(dto);
  }
}

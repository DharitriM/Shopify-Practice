import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductMaster } from './product-master.entity';
import { StoreProduct } from './store-product.entity';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { ShopifyService } from '../shopify/shopify.service';
import { Store } from '../stores/store.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProductMaster, StoreProduct, Store])],
  providers: [ProductsService, ShopifyService],
  controllers: [ProductsController],
  exports: [ProductsService],
})
export class ProductsModule {}

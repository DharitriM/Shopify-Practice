import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopifyService } from './shopify.service';
import { ShopifyController } from './shopify.controller';
import { Store } from 'src/stores/store.entity';
import { StoreProduct } from 'src/products/store-product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Store, StoreProduct])],
  controllers: [ShopifyController],
  providers: [ShopifyService],
  exports: [ShopifyService],
})
export class ShopifyModule {}

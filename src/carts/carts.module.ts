import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart } from './cart.entity';
import { CartItem } from './cart-item.entity';
import { CartsService } from './carts.service';
import { CartsController } from './carts.controller';
import { StoreProduct } from '../products/store-product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cart, CartItem, StoreProduct])],
  providers: [CartsService],
  controllers: [CartsController],
})
export class CartsModule {}

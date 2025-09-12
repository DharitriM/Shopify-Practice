import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // <-- Add this import!
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Store } from './stores/store.entity';
import { ProductMaster } from './products/product-master.entity';
import { StoreProduct } from './products/store-product.entity';
import { Cart } from './carts/cart.entity';
import { CartItem } from './carts/cart-item.entity';
import { Seller } from './sellers/seller.entity';
import { StoresModule } from './stores/stores.module';
import { ProductsModule } from './products/products.module';
import { CartsModule } from './carts/carts.module';
import { SellersModule } from './sellers/sellers.module';
import { ShopifyModule } from './shopify/shopify.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // <-- Add this line!
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'shopify_integration',
      autoLoadEntities: true,
      // synchronize: true, // use only in development
    }),
    TypeOrmModule.forFeature([
      Store,
      ProductMaster,
      StoreProduct,
      Cart,
      CartItem,
      Seller
    ]),
    StoresModule,
    ProductsModule,
    CartsModule,
    SellersModule,
    ShopifyModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
import { StoreProduct } from 'src/products/store-product.entity';
import { Seller } from 'src/sellers/seller.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from 'typeorm';

@Entity('stores')
export class Store {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  shopifyStoreId: string; // Shopify's shop ID

  @Column()
  name: string;

  @Column()
  domain: string;

  @Column()
  accessToken: string; // token from Shopify OAuth

  @ManyToOne(() => Seller, (seller) => seller.stores, { onDelete: 'CASCADE' })
  seller: Seller;

  @OneToMany(() => StoreProduct, (sp) => sp.store)
  products: StoreProduct[];
}

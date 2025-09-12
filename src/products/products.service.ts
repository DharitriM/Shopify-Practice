// src/products/products.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductMaster } from './product-master.entity';
import { StoreProduct } from './store-product.entity';
import { CreateProductMasterDto } from './dto/create-product-master.dto';
import { CreateStoreProductDto } from './dto/create-store-product.dto';
import { ShopifyService } from '../shopify/shopify.service';
import { Store } from '../stores/store.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductMaster)
    private pmRepo: Repository<ProductMaster>,
    @InjectRepository(StoreProduct)
    private spRepo: Repository<StoreProduct>,
    @InjectRepository(Store)
    private storesRepo: Repository<Store>,
    private readonly shopifyService: ShopifyService,
  ) {}

  // Product master CRUD
  async createProductMaster(dto: CreateProductMasterDto): Promise<ProductMaster> {
    const pm = this.pmRepo.create(dto);
    return this.pmRepo.save(pm);
  }

  async listProductMasters(): Promise<ProductMaster[]> {
    return this.pmRepo.find({ relations: ['storeProducts'] });
  }

  async getProductMaster(id: string): Promise<ProductMaster> {
    const pm = await this.pmRepo.findOne({ where: { id }, relations: ['storeProducts'] });
    if (!pm) throw new NotFoundException('Product master not found');
    return pm;
  }

  // Create store-specific listing
async createStoreProduct(dto: CreateStoreProductDto): Promise<StoreProduct> {
  const pm = await this.pmRepo.findOne({ where: { id: dto.productMasterId } });
  if (!pm) throw new NotFoundException('Product master not found');

  const store = await this.storesRepo.findOne({ where: { id: dto.storeId } });
  if (!store) throw new NotFoundException('Store not found');

  let shopifyProductId: string | undefined = undefined;
  if (dto.shopifyCreate) {
    const payload = {
      title: dto.title ?? pm.title,
      body_html: dto.description ?? pm.description ?? '',
      variants: [{ price: dto.price.toFixed(2) }],
    };
    const created = await this.shopifyService.createProductOnStore(store.id, payload);
    shopifyProductId = (created.id !== undefined) ? String(created.id) : undefined;
  }

  const sp = this.spRepo.create({
    productMaster: pm,
    store,
    price: dto.price,
    stock: dto.stock,
    shopifyProductId,
    // seller: REMOVE THIS LINE
  });
  return this.spRepo.save(sp);
}

async listStoreProductsForMaster(productMasterId: string): Promise<StoreProduct[]> {
  return this.spRepo.find({
    where: { productMaster: { id: productMasterId } },
    relations: ['store'], // REMOVE 'seller'
  });
}
}

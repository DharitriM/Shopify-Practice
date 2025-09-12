import '@shopify/shopify-api/adapters/node';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { shopifyApi, ApiVersion, Session, DataType } from '@shopify/shopify-api';
import { Store } from 'src/stores/store.entity';
import { StoreProduct } from 'src/products/store-product.entity';

// Minimal typings for Shopify REST responses
interface ShopifyShop {
  id: number;
  name: string;
  myshopify_domain: string;
}

interface ShopifyVariant {
  id: number;
  price: string;
}

interface ShopifyProduct {
  id: number;
  title: string;
  body_html?: string;
  variants?: ShopifyVariant[];
}

@Injectable()
export class ShopifyService {
  private readonly logger = new Logger(ShopifyService.name);
  private shopify: ReturnType<typeof shopifyApi>;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Store)
    private readonly storeRepo: Repository<Store>,
    @InjectRepository(StoreProduct)
    private readonly productRepo: Repository<StoreProduct>,
  ) {
    const apiKey = this.configService.get<string>('SHOPIFY_API_KEY');
    const apiSecretKey = this.configService.get<string>('SHOPIFY_API_SECRET');
    const scopesRaw = this.configService.get<string>('SHOPIFY_SCOPES');
    const hostName = this.configService.get<string>('SHOPIFY_HOST');

    this.shopify = shopifyApi({
      apiKey: typeof apiKey === 'string' ? apiKey : '',
      apiSecretKey: typeof apiSecretKey === 'string' ? apiSecretKey : '',
      scopes: typeof scopesRaw === 'string' ? scopesRaw.split(',') : ['read_products'],
      hostName: typeof hostName === 'string' ? hostName : '',
      apiVersion: ApiVersion.July25,
      isEmbeddedApp: false,
    });
  }

  async syncStore(domain: string, accessToken: string): Promise<Store> {
    const session = new Session({
      id: `${domain}_${accessToken}`,
      shop: domain,
      state: '',
      isOnline: false,
      accessToken,
      scope: String(this.configService.get<string>('SHOPIFY_SCOPES') ?? ''),
      // scope: this.configService.get<string>('SHOPIFY_SCOPES') ?? '',
      expires: undefined,
    });
    const client = new this.shopify.clients.Rest({ session });
    // const client = new this.shopify.clients.Rest({ domain, accessToken });

    // ✅ Narrow to known type instead of any
    const shopResp = await client.get({ path: 'shop' });
    const shopData = (shopResp.body as { shop: ShopifyShop }).shop;

    let store = await this.storeRepo.findOne({
      where: { shopifyStoreId: shopData.id.toString() },
    });

    if (!store) {
      store = this.storeRepo.create({
        shopifyStoreId: shopData.id.toString(),
        name: shopData.name,
        domain: shopData.myshopify_domain,
        accessToken,
      });
    } else {
      store.name = shopData.name;
      store.domain = shopData.myshopify_domain;
      store.accessToken = accessToken;
    }
    await this.storeRepo.save(store);

    // ✅ Type safe products
    const productsResp = await client.get({ path: 'products' });
    const products = (productsResp.body as { products: ShopifyProduct[] }).products;

    await this.productRepo.delete({ store: { id: store.id } });

    const storeProducts = products.map((p) =>
      this.productRepo.create({
        shopifyProductId: p.id.toString(),
        price: p.variants?.[0]?.price ? Number(p.variants[0].price) : undefined,
        store,
        // title: p.title,
        // description: p.body_html ?? '',
      }),
    );

    await this.productRepo.save(storeProducts);

    this.logger.log(`Synced ${products.length} products for store ${store.name}`);
    return store;
  }

  async createProductOnStore(storeId: string, payload: { title: string; body_html: string; variants: { price: string }[] }): Promise<{ id: number }> {
  const store = await this.storeRepo.findOne({ where: { id: storeId } });
  if (!store) throw new Error('Store not found');

  const session = new Session({
    id: `${store.domain}_${store.accessToken}`,
    shop: store.domain,
    state: '',
    isOnline: false,
    accessToken: store.accessToken,
    scope: '',
    expires: undefined,
  });

  const client = new this.shopify.clients.Rest({ session });

  const resp = await client.post({
    path: 'products',
    data: { product: payload },
    type: DataType.JSON,
  });

  // Return the created product's ID
  return { id: (resp.body as { product: { id: number } }).product.id };
}
}

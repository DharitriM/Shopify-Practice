export class CreateStoreProductDto {
  productMasterId!: string;
  storeId!: string;
  price!: number;
  stock!: number;
  title?: string;
  description?: string;
  shopifyCreate?: boolean; // whether to push to Shopify immediately
}

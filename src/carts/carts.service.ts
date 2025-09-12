import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './cart.entity';
import { CartItem } from './cart-item.entity';
import { StoreProduct } from '../products/store-product.entity';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly itemRepo: Repository<CartItem>,
    @InjectRepository(StoreProduct) private readonly storeProductRepo: Repository<StoreProduct>,
  ) {}

  async create(storeId: string): Promise<Cart> {
    const cart = this.cartRepo.create({ store: { id: storeId } });
    return this.cartRepo.save(cart);
  }

  async addItem(cartId: string, storeProductId: string, quantity = 1): Promise<CartItem> {
    const cart = await this.cartRepo.findOne({ where: { id: cartId }, relations: ['items'] });
    if (!cart) throw new NotFoundException('Cart not found');

    const sp = await this.storeProductRepo.findOne({ where: { id: storeProductId } });
    if (!sp) throw new NotFoundException('Store product not found');

    const item = this.itemRepo.create({ cart, storeProduct: sp, quantity });
    return this.itemRepo.save(item);
  }

  async getCart(cartId: string): Promise<Cart> {
    const cart = await this.cartRepo.findOne({ where: { id: cartId }, relations: ['items', 'items.storeProduct'] });
    if (!cart) throw new NotFoundException('Cart not found');
    return cart;
  }

  async removeItem(itemId: string): Promise<void> {
    await this.itemRepo.delete(itemId);
  }
}

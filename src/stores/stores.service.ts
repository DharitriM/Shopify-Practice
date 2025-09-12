// src/stores/stores.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Store } from './store.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class StoresService {
  constructor(@InjectRepository(Store) private readonly storeRepo: Repository<Store>) {}

  create(store: Partial<Store>): Promise<Store> {
    const s = this.storeRepo.create(store);
    return this.storeRepo.save(s);
  }

  list(): Promise<Store[]> {
    return this.storeRepo.find();
  }

  async findOne(id: string): Promise<Store> {
    const store = await this.storeRepo.findOne({ where: { id } });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async update(id: string, data: Partial<Store>): Promise<Store> {
    const store = await this.findOne(id);
    Object.assign(store, data);
    return this.storeRepo.save(store);
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seller } from './seller.entity';

@Injectable()
export class SellersService {
  constructor(@InjectRepository(Seller) private readonly repo: Repository<Seller>) {}

  create(data: Partial<Seller>): Promise<Seller> {
    const s = this.repo.create(data);
    return this.repo.save(s);
  }

  list(): Promise<Seller[]> {
    return this.repo.find({ relations: ['stores'] });
  }

  async get(id: string): Promise<Seller> {
    const s = await this.repo.findOne({ where: { id }, relations: ['stores'] });
    if (!s) throw new NotFoundException('Seller not found');
    return s;
  }

  async update(id: string, data: Partial<Seller>): Promise<Seller> {
    const s = await this.get(id);
    Object.assign(s, data);
    return this.repo.save(s);
  }
}

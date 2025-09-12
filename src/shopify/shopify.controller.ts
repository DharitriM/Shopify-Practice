import { Controller, Post, Body } from '@nestjs/common';
import { ShopifyService } from './shopify.service';

@Controller('shopify')
export class ShopifyController {
  constructor(private readonly shopifyService: ShopifyService) {}

  @Post('sync-store')
  async syncStore(@Body() body: { domain: string; accessToken: string }) {
    return this.shopifyService.syncStore(body.domain, body.accessToken);
  }
}

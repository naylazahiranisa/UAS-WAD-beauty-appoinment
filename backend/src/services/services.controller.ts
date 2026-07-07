import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ServicesService } from './services.service.js';

@Controller('api/services')
export class ServicesController {
  constructor(private servicesService: ServicesService) {}

  @Get()
  findAll(@Query('category') category?: string, @Query('search') search?: string) {
    return this.servicesService.findAll(category, search);
  }

  @Get('featured')
  findFeatured() {
    return this.servicesService.findFeatured();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.servicesService.findOne(id);
  }
}

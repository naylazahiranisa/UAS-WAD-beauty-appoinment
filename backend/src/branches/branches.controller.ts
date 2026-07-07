import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { BranchesService } from './branches.service.js';

@Controller('api/branches')
export class BranchesController {
  constructor(private branchesService: BranchesService) {}

  @Get()
  findAll() {
    return this.branchesService.findAll();
  }

  @Get('nearby')
  findNearby(@Query('lat') lat: string, @Query('lng') lng: string) {
    return this.branchesService.findNearby(parseFloat(lat), parseFloat(lng));
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.branchesService.findOne(id);
  }
}

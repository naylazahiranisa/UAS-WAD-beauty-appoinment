import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { TherapistsService } from './therapists.service.js';

@Controller('api/therapists')
export class TherapistsController {
  constructor(private therapistsService: TherapistsService) {}

  @Get('branch/:branchId')
  findByBranch(@Param('branchId', ParseIntPipe) branchId: number) {
    return this.therapistsService.findByBranch(branchId);
  }

  @Get('availability')
  getAvailability(
    @Query('therapistId', ParseIntPipe) therapistId: number,
    @Query('date') date: string,
  ) {
    return this.therapistsService.getAvailability(therapistId, date);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.therapistsService.findOne(id);
  }
}

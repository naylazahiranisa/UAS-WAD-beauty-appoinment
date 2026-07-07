import { Module } from '@nestjs/common';
import { TherapistsService } from './therapists.service.js';
import { TherapistsController } from './therapists.controller.js';

@Module({
  controllers: [TherapistsController],
  providers: [TherapistsService],
})
export class TherapistsModule {}

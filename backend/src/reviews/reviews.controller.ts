import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Controller('api/reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req: any, @Body() data: { bookingId: number; rating: number; comment?: string }) {
    return this.reviewsService.create({ ...data, userId: req.user.id });
  }

  @Get('service/:serviceId')
  findByService(@Param('serviceId', ParseIntPipe) serviceId: number) {
    return this.reviewsService.findByService(serviceId);
  }
}

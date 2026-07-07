import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(data: { bookingId: number; userId: number; rating: number; comment?: string }) {
    const booking = await this.prisma.booking.findUnique({ where: { id: data.bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== 'COMPLETED') throw new BadRequestException('Can only review completed bookings');
    const existing = await this.prisma.review.findUnique({ where: { bookingId: data.bookingId } });
    if (existing) throw new BadRequestException('Already reviewed this booking');
    return this.prisma.review.create({
      data: { bookingId: data.bookingId, userId: data.userId, rating: data.rating, comment: data.comment },
    });
  }

  async findByService(serviceId: number) {
    return this.prisma.review.findMany({
      where: { booking: { serviceId } },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}

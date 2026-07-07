import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: number;
    branchId: number;
    serviceId: number;
    therapistId?: number;
    date: string;
    timeStart: string;
    timeEnd: string;
    subtotal: number;
    taxFee: number;
    total: number;
  }) {
    const existing = await this.prisma.booking.findFirst({
      where: {
        therapistId: data.therapistId,
        date: new Date(data.date),
        timeStart: data.timeStart,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });
    if (existing) throw new BadRequestException('Time slot already booked');
    const bookingCode = await this.generateBookingCode();
    return this.prisma.booking.create({
      data: {
        userId: data.userId,
        branchId: data.branchId,
        serviceId: data.serviceId,
        therapistId: data.therapistId,
        date: new Date(data.date),
        timeStart: data.timeStart,
        timeEnd: data.timeEnd,
        subtotal: data.subtotal,
        taxFee: data.taxFee,
        total: data.total,
        status: 'PENDING',
        bookingCode,
      },
      include: { branch: true, service: true, therapist: true },
    });
  }

  private async generateBookingCode(): Promise<string> {
    const chars = '23456789';
    for (let attempt = 0; attempt < 20; attempt++) {
      let code = 'BA-';
      for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
      const existing = await this.prisma.booking.findUnique({ where: { bookingCode: code } });
      if (!existing) return code;
    }
    throw new BadRequestException('Failed to generate unique booking code');
  }

  async findMy(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { branch: true, service: true, therapist: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { branch: true, service: true, therapist: true, user: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async cancel(id: number, userId: number) {
    const booking = await this.findOne(id);
    if (booking.userId !== userId) throw new ForbiddenException('Not your booking');
    if (booking.status !== 'PENDING') throw new BadRequestException('Can only cancel pending bookings');
    return this.prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { branch: true, service: true, therapist: true },
    });
  }

  async reschedule(id: number, userId: number, data: { date: string; timeStart: string; timeEnd: string }) {
    const booking = await this.findOne(id);
    if (booking.userId !== userId) throw new ForbiddenException('Not your booking');
    if (booking.status !== 'PENDING') throw new BadRequestException('Can only reschedule pending bookings');
    return this.prisma.booking.update({
      where: { id },
      data: { date: new Date(data.date), timeStart: data.timeStart, timeEnd: data.timeEnd },
      include: { branch: true, service: true, therapist: true },
    });
  }
}

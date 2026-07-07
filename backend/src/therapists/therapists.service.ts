import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TherapistsService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: number) {
    return this.prisma.therapist.findUnique({ where: { id }, include: { branch: true } });
  }

  async findByBranch(branchId: number) {
    return this.prisma.therapist.findMany({
      where: { branchId },
      include: { branch: true },
    });
  }

  async getAvailability(therapistId: number, date: string) {
    const day = new Date(date).getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const bookings = await this.prisma.booking.findMany({
      where: {
        therapistId,
        date: new Date(date),
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });
    const slots = ['09:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'];
    const bookedTimes = bookings.map((b) => b.timeStart);
    return slots
      .filter((s) => !bookedTimes.includes(s))
      .map((s) => ({ time: s, available: true }));
  }
}

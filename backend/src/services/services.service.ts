import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ServicesService {
  constructor(private prisma: PrismaService) {}

  async findAll(category?: string, search?: string) {
    const where: any = {};
    if (category && category !== 'all') where.category = category;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }
    return this.prisma.service.findMany({ where, include: { branch: true } });
  }

  async findFeatured() {
    return this.prisma.service.findMany({
      where: { isFeatured: true },
      take: 6,
      include: { branch: true },
    });
  }

  async findOne(id: number) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: { branch: true },
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }
}

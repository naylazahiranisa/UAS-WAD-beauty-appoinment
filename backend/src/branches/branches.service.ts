import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class BranchesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.branch.findMany({ where: { isActive: true } });
  }

  async findNearby(lat: number, lng: number) {
    const branches = await this.prisma.branch.findMany({ where: { isActive: true } });
    return branches.map((b) => {
      const distance = this.haversine(lat, lng, b.lat, b.lng);
      return { ...b, distance: Math.round(distance * 10) / 10 };
    }).sort((a, b) => a.distance - b.distance);
  }

  async findOne(id: number) {
    const branch = await this.prisma.branch.findUnique({
      where: { id },
      include: { services: true, therapists: true },
    });
    if (!branch) throw new NotFoundException('Branch not found');
    return branch;
  }

  private haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
}

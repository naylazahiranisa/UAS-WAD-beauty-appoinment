import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [totalBookings, pendingRequests, activeBranches, revenue] = await Promise.all([
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: 'PENDING' } }),
      this.prisma.branch.count({ where: { isActive: true } }),
      this.prisma.booking.aggregate({ _sum: { total: true }, where: { status: 'COMPLETED' } }),
    ]);
    return {
      totalBookings,
      pendingRequests,
      activeBranches,
      totalRevenue: revenue._sum.total || 0,
    };
  }

  async getBookings(branchId?: number, status?: string, date?: string) {
    const where: any = {};
    if (branchId) where.branchId = branchId;
    if (status && status !== 'all') where.status = status;
    if (date) where.date = new Date(date);
    return this.prisma.booking.findMany({
      where,
      include: { branch: true, service: true, therapist: true, user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateBookingStatus(id: number, status: string) {
    return this.prisma.booking.update({
      where: { id },
      data: { status: status as any },
      include: { branch: true, service: true, therapist: true, user: true },
    });
  }

  async getBranches() {
    return this.prisma.branch.findMany({
      include: { _count: { select: { therapists: true, bookings: true, services: true } } },
    });
  }

  async createBranch(data: any) {
    return this.prisma.branch.create({
      data,
      include: { _count: { select: { therapists: true, bookings: true, services: true } } },
    });
  }

  async updateBranch(id: number, data: any) {
    return this.prisma.branch.update({
      where: { id },
      data,
      include: { _count: { select: { therapists: true, bookings: true, services: true } } },
    });
  }

  async deleteBranch(id: number) {
    return this.prisma.branch.delete({ where: { id } });
  }

  async getServices() {
    return this.prisma.service.findMany({ include: { branch: true } });
  }

  async createService(data: any) {
    return this.prisma.service.create({ data, include: { branch: true } });
  }

  async updateService(id: number, data: any) {
    return this.prisma.service.update({ where: { id }, data, include: { branch: true } });
  }

  async deleteService(id: number) {
    return this.prisma.service.delete({ where: { id } });
  }

  async getTherapists() {
    return this.prisma.therapist.findMany({ include: { branch: true } });
  }

  async createTherapist(data: any) {
    if (Array.isArray(data.specialties)) {
      data.specialties = JSON.stringify(data.specialties);
    }
    return this.prisma.therapist.create({ data, include: { branch: true } });
  }

  async updateTherapist(id: number, data: any) {
    if (Array.isArray(data.specialties)) {
      data.specialties = JSON.stringify(data.specialties);
    }
    return this.prisma.therapist.update({ where: { id }, data, include: { branch: true } });
  }

  async deleteTherapist(id: number) {
    return this.prisma.therapist.delete({ where: { id } });
  }

  async getUsers() {
    const users = await this.prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      select: {
        id: true, role: true, name: true, email: true, phone: true, avatarUrl: true, createdAt: true,
        bookings: {
          include: { service: true, branch: true, therapist: true },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { bookings: true } },
      },
    });
    return users.map((u) => ({
      ...u,
      totalSpent: u.bookings
        .filter((b) => b.status === 'COMPLETED')
        .reduce((sum, b) => sum + b.total, 0),
    }));
  }

  async getBookingTrends(days = 7) {
    const data: { day: string; count: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = new Date(d);
      start.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);
      const count = await this.prisma.booking.count({
        where: { createdAt: { gte: start, lte: end } },
      });
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      data.push({ day: dayName, count });
    }
    return data;
  }
}

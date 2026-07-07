import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AdminService } from './admin.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('api/admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard-stats')
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('booking-trends')
  getBookingTrends(@Query('days') days?: string) {
    return this.adminService.getBookingTrends(days ? parseInt(days) : 7);
  }

  @Get('bookings')
  getBookings(
    @Query('branchId') branchId?: string,
    @Query('status') status?: string,
    @Query('date') date?: string,
  ) {
    return this.adminService.getBookings(
      branchId ? parseInt(branchId) : undefined,
      status,
      date,
    );
  }

  @Patch('bookings/:id/status')
  updateBookingStatus(@Param('id', ParseIntPipe) id: number, @Body() data: { status: string }) {
    return this.adminService.updateBookingStatus(id, data.status);
  }

  @Get('branches')
  getBranches() {
    return this.adminService.getBranches();
  }

  @Post('branches')
  createBranch(@Body() data: any) {
    return this.adminService.createBranch(data);
  }

  @Patch('branches/:id')
  updateBranch(@Param('id', ParseIntPipe) id: number, @Body() data: any) {
    return this.adminService.updateBranch(id, data);
  }

  @Delete('branches/:id')
  deleteBranch(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteBranch(id);
  }

  @Get('services')
  getServices() {
    return this.adminService.getServices();
  }

  @Post('services')
  createService(@Body() data: any) {
    return this.adminService.createService(data);
  }

  @Patch('services/:id')
  updateService(@Param('id', ParseIntPipe) id: number, @Body() data: any) {
    return this.adminService.updateService(id, data);
  }

  @Delete('services/:id')
  deleteService(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteService(id);
  }

  @Get('therapists')
  getTherapists() {
    return this.adminService.getTherapists();
  }

  @Post('therapists')
  createTherapist(@Body() data: any) {
    return this.adminService.createTherapist(data);
  }

  @Patch('therapists/:id')
  updateTherapist(@Param('id', ParseIntPipe) id: number, @Body() data: any) {
    return this.adminService.updateTherapist(id, data);
  }

  @Delete('therapists/:id')
  deleteTherapist(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteTherapist(id);
  }

  @Get('users')
  getUsers() {
    return this.adminService.getUsers();
  }
}

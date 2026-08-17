import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { DashboardService } from './dashboard.service.js';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  summary() {
    return this.dashboardService.summary();
  }

  @Get('arrivals-30d')
  arrivalsLast30Days() {
    return this.dashboardService.arrivalsLast30Days();
  }

  @Get('arrivals-monthly')
  arrivalsMonthly() {
    return this.dashboardService.arrivalsMonthly();
  }

  @Get('recent-activity')
  recentActivity() {
    return this.dashboardService.recentActivity();
  }
}

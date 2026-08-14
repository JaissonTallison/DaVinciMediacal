import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { AuthModule } from './auth/auth.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { EncountersModule } from './encounters/encounters.module.js';
import { InternmentModule } from './internment/internment.module.js';
import { ObservationModule } from './observation/observation.module.js';
import { PatientsModule } from './patients/patients.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ReceptionModule } from './reception/reception.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { TriageModule } from './triage/triage.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    EncountersModule,
    UsersModule,
    AuthModule,
    PatientsModule,
    ReceptionModule,
    TriageModule,
    AttendanceModule,
    ObservationModule,
    InternmentModule,
    ReportsModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

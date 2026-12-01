import { Module } from '@nestjs/common';
import { PatientsController } from './patients.controller.js';
import { PatientsService } from './patients.service.js';
import {
  DisabledSusLookupProvider,
  SUS_LOOKUP_PROVIDER,
} from './sus-lookup.provider.js';

@Module({
  controllers: [PatientsController],
  providers: [
    PatientsService,
    { provide: SUS_LOOKUP_PROVIDER, useClass: DisabledSusLookupProvider },
  ],
  exports: [PatientsService],
})
export class PatientsModule {}

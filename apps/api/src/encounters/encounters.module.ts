import { Global, Module } from '@nestjs/common';
import { EncountersService } from './encounters.service.js';

@Global()
@Module({
  providers: [EncountersService],
  exports: [EncountersService],
})
export class EncountersModule {}

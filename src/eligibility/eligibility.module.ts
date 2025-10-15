import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EligibilityController } from './eligibility.controller';
import { EligibilityService } from './eligibility.service';
import { Member } from '../database/entities/member.entity';
import { InsuranceEvaluation } from '../database/entities/insurance-evaluation.entity';
import { MembersModule } from '../members/members.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Member, InsuranceEvaluation]),
    MembersModule,
  ],
  controllers: [EligibilityController],
  providers: [EligibilityService],
  exports: [EligibilityService],
})
export class EligibilityModule {}

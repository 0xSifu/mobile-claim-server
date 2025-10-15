import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Member } from './entities/member.entity';
import { MedicalRecord } from './entities/medical-record.entity';
import { BmiStatus } from './entities/bmi-status.entity';
import { BloodPressureStatus } from './entities/blood-pressure-status.entity';
import { InsuranceEvaluation } from './entities/insurance-evaluation.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_DATABASE', 'face_recognition'),
        entities: [Member, MedicalRecord, BmiStatus, BloodPressureStatus, InsuranceEvaluation],
        synchronize: false, // Disable synchronization to prevent schema conflicts
      }),
    }),
    TypeOrmModule.forFeature([
      Member,
      MedicalRecord,
      BmiStatus,
      BloodPressureStatus,
      InsuranceEvaluation,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FaceRecognitionModule } from './face-recognition/face-recognition.module';
import { StorageModule } from './storage/storage.module';
import { DatabaseModule } from './database/database.module';
import { MembersModule } from './members/members.module';
import { EligibilityModule } from './eligibility/eligibility.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    StorageModule,
    MembersModule,
    FaceRecognitionModule,
    EligibilityModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

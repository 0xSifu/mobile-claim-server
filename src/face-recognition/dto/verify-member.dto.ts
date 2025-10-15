import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class VerifyMemberDto {
  @ApiProperty({ required: false, type: Number })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  tinggi_cm?: number;

  @ApiProperty({ required: false, type: Number })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  berat_kg?: number;
  
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  phone?: string;
  
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  email?: string;
  
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  bank_name?: string;
  
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  account_number?: string;
  
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  account_beneficiary?: string;
  
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  disease?: string;
  
  @ApiProperty({ required: false, type: Number })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  sistol?: number;
  
  @ApiProperty({ required: false, type: Number })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  diastol?: number;

  @ApiProperty({ required: false, type: String, enum: ['true', 'false'] })
  @IsString()
  @IsOptional()
  @Transform(({ value }) => {
    return String(value).toLowerCase();
  })
  smoker?: string;

  @ApiProperty({ required: false, type: String, enum: ['true', 'false'] })
  @IsString()
  @IsOptional()
  @Transform(({ value }) => {
    return String(value).toLowerCase();
  })
  alcoholic?: string;
}

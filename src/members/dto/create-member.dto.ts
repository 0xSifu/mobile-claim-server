import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsDate, IsNumber, IsBoolean, registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Custom decorator for boolean values from form data
function IsFormBoolean(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isFormBoolean',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          console.log(`Validating ${args.property} with value:`, value, typeof value);
          return typeof value === 'boolean';
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must be a boolean value`;
        },
      },
    });
  };
}

export class CreateMemberDto {
  @ApiProperty({ required: true, description: 'Member ID (must be unique)' })
  @IsNumber()
  @Type(() => Number)
  member_id: number;
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  nama_member?: string;

  @ApiProperty({ required: false, enum: ['M', 'F'] })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiProperty({ required: false, type: Date })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  dob?: Date;

  @ApiProperty({ required: true, type: Number })
  @IsNumber()
  @Type(() => Number) // Transform string to number
  tinggi_cm: number;

  @ApiProperty({ required: true, type: Number })
  @IsNumber()
  @Type(() => Number) // Transform string to number
  berat_kg: number;
  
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
  @Type(() => Number)
  @IsOptional()
  sistol?: number;
  
  @ApiProperty({ required: false, type: Number })
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  diastol?: number;

  @ApiProperty({ required: false, type: String, enum: ['true', 'false'] })
  @IsString()
  @IsOptional()
  @Transform(({ value }) => {
    console.log('Smoker raw value before transform:', value, typeof value);
    // Store as string 'true' or 'false'
    return String(value).toLowerCase();
  })
  smoker?: string;

  @ApiProperty({ required: false, type: String, enum: ['true', 'false'] })
  @IsString()
  @IsOptional()
  @Transform(({ value }) => {
    console.log('Alcoholic raw value before transform:', value, typeof value);
    // Store as string 'true' or 'false'
    return String(value).toLowerCase();
  })
  alcoholic?: string;
}

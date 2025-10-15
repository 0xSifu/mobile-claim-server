import { ApiProperty } from '@nestjs/swagger';

export class SocialFactorsDto {
  @ApiProperty({ description: 'Whether the member is a smoker' })
  smoker: boolean;

  @ApiProperty({ description: 'Whether the member consumes alcohol' })
  alcoholic: boolean;

  @ApiProperty({ description: 'Loading rate percentage for social factors' })
  loadingRate: number;
}

export class DiseaseFactorsDto {
  @ApiProperty({ description: 'Whether the member has a risky disease' })
  hasRiskyDisease: boolean;

  @ApiProperty({ description: 'Loading rate percentage for disease' })
  diseaseLoadingRate: number;

  @ApiProperty({ 
    description: 'Risk level of the disease',
    enum: ['LOW', 'MEDIUM', 'HIGH', 'VERY_HIGH']
  })
  diseaseRiskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
}

export class EligibilityDetailsDto {
  @ApiProperty({ description: 'BMI category' })
  bmiCategory: string;

  @ApiProperty({ description: 'BMI value' })
  bmiValue: number;

  @ApiProperty({ description: 'Loading rate percentage for BMI' })
  bmiLoadingRate: number;

  @ApiProperty({ type: SocialFactorsDto })
  socialFactors: SocialFactorsDto;

  @ApiProperty({ type: DiseaseFactorsDto })
  diseaseFactors: DiseaseFactorsDto;
}

export class EligibilityResultDto {
  @ApiProperty({ 
    description: 'Eligibility status',
    enum: ['STANDARD', 'SUB-STANDARD-I', 'SUB-STANDARD-II', 'SUB-STANDARD-III', 'REJECTED']
  })
  status: 'STANDARD' | 'SUB-STANDARD-I' | 'SUB-STANDARD-II' | 'SUB-STANDARD-III' | 'REJECTED';

  @ApiProperty({ description: 'Total loading rate percentage' })
  loadingRate: number;

  @ApiProperty({ type: EligibilityDetailsDto })
  details: EligibilityDetailsDto;
}

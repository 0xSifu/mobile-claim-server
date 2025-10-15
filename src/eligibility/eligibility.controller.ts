import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Logger,
  Post,
  Body,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EligibilityService } from './eligibility.service';
import { EligibilityResultDto } from './dto/eligibility-result.dto';
import { Member } from '../database/entities/member.entity';

@ApiTags('eligibility')
@Controller('api/v1/eligibility')
export class EligibilityController {
  private readonly logger = new Logger(EligibilityController.name);

  constructor(private readonly eligibilityService: EligibilityService) {}

  /**
   * Get eligibility by member ID
   * @param id Member ID
   * @returns Eligibility result
   */
  @ApiOperation({ summary: 'Get eligibility by member ID' })
  @ApiResponse({
    status: 200,
    description: 'Eligibility result',
    type: EligibilityResultDto,
  })
  @Get(':id')
  async getEligibilityById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<EligibilityResultDto> {
    this.logger.log(`Getting eligibility for member ID: ${id}`);
    return this.eligibilityService.getEligibilityById(id);
  }

  /**
   * Calculate eligibility from member data
   * @param memberData Member data
   * @returns Eligibility result
   */
  @ApiOperation({ summary: 'Calculate eligibility from member data' })
  @ApiResponse({
    status: 200,
    description: 'Eligibility result',
    type: EligibilityResultDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Missing required fields',
  })
  @Post('calculate')
  async calculateEligibility(
    @Body() memberData: Member,
  ): Promise<EligibilityResultDto> {
    this.logger.log(`Calculating eligibility for member data: ${JSON.stringify(memberData)}`);
    
    // Validate required fields
    if (!memberData.tinggi_cm || !memberData.berat_kg) {
      this.logger.error('Missing required fields: height and weight are required');
      throw new BadRequestException('Missing required fields: height (tinggi_cm) and weight (berat_kg) are required for eligibility calculation');
    }
    
    // Validate height and weight are positive numbers
    if (memberData.tinggi_cm <= 0 || memberData.berat_kg <= 0) {
      this.logger.error('Invalid height or weight values: must be positive numbers');
      throw new BadRequestException('Invalid height or weight values: must be positive numbers');
    }
    
    return this.eligibilityService.calculateEligibility(memberData);
  }
}

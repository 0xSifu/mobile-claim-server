import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  Get,
  Param,
  ParseIntPipe,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiResponse } from '@nestjs/swagger';
import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { Member } from '../database/entities/member.entity';

@ApiTags('members')
@Controller('api/v1/members')
export class MembersController {
  private readonly logger = new Logger(MembersController.name);

  constructor(private readonly membersService: MembersService) {}

  /**
   * Create a new member with face image
   * @param createMemberDto Member data
   * @param file Image file
   * @returns Created member
   */
  @ApiOperation({ summary: 'Create a new member with face image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        member_id: { type: 'number', description: 'Member ID (must be unique)' },
        nama_member: { type: 'string' },
        gender: { type: 'string', enum: ['M', 'F'] },
        dob: { type: 'string', format: 'date' },
        tinggi_cm: { type: 'number' },
        berat_kg: { type: 'number' },
        phone: { type: 'string' },
        email: { type: 'string' },
        bank_name: { type: 'string' },
        account_number: { type: 'string' },
        account_beneficiary: { type: 'string' },
        disease: { type: 'string' },
        sistol: { type: 'number' },
        diastol: { type: 'number' },
        smoker: { type: 'boolean' },
        alcoholic: { type: 'boolean' },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Face image (jpg, jpeg, png) - max 2MB',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Member created successfully',
    type: Member,
  })
  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: 2 * 1024 * 1024, // 2MB in bytes
      },
    }),
  )
  async createMember(
    @Body() createMemberDto: CreateMemberDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<Member> {
    try {
      if (!file) {
        throw new BadRequestException('Image file is required');
      }
      
      // Debug the DTO values
      this.logger.log(`Received DTO: ${JSON.stringify(createMemberDto)}`);

      return await this.membersService.createMember(
        createMemberDto,
        file.buffer,
        file.originalname,
        file.mimetype,
      );
    } catch (error) {
      this.logger.error(`Error in createMember: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get member by ID
   * @param id Member ID
   * @returns Member
   */
  @ApiOperation({ summary: 'Get member by ID' })
  @ApiResponse({
    status: 200,
    description: 'Member found',
    type: Member,
  })
  @Get(':id')
  async getMemberById(@Param('id', ParseIntPipe) id: number): Promise<Member> {
    return this.membersService.getMemberById(id);
  }

  /**
   * Get all members
   * @returns List of members
   */
  @ApiOperation({ summary: 'Get all members' })
  @ApiResponse({
    status: 200,
    description: 'List of members',
    type: [Member],
  })
  @Get()
  async getAllMembers(): Promise<Member[]> {
    return this.membersService.getAllMembers();
  }

  /**
   * Check if a member's profile is complete
   * @param id Member ID
   * @returns Profile completion status
   */
  @ApiOperation({ summary: 'Check if a member\'s profile is complete' })
  @ApiResponse({
    status: 200,
    description: 'Profile completion status',
    schema: {
      type: 'object',
      properties: {
        isComplete: { type: 'boolean' },
        missingFields: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  @Get(':id/profile-status')
  async checkProfileStatus(@Param('id', ParseIntPipe) id: number): Promise<{ isComplete: boolean; missingFields: string[] }> {
    return this.membersService.checkProfileStatus(id);
  }

  /**
   * Check if a member exists and has contact information (phone and email)
   * @param id Member ID
   * @returns Member existence and contact info status
   */
  @ApiOperation({ summary: 'Check if a member exists and has contact information' })
  @ApiResponse({
    status: 200,
    description: 'Member existence and contact info status',
    schema: {
      type: 'object',
      properties: {
        exists: { type: 'boolean' },
        hasContactInfo: { type: 'boolean' },
      },
    },
  })
  @Get(':id/check-data')
  async checkMemberData(@Param('id', ParseIntPipe) id: number): Promise<{ exists: boolean; hasContactInfo: boolean }> {
    return this.membersService.checkMemberData(id);
  }

  /**
   * Update member profile
   * @param id Member ID
   * @param updateData Update data
   * @returns Updated member
   */
  @ApiOperation({ summary: 'Update member profile' })
  @ApiResponse({
    status: 200,
    description: 'Member updated successfully',
    type: Member,
  })
  @Post(':id/update-profile')
  async updateProfile(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateData: Partial<CreateMemberDto>,
  ): Promise<Member> {
    return this.membersService.updateProfile(id, updateData);
  }
}

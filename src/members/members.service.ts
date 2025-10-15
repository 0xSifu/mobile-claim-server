import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Member } from '../database/entities/member.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  constructor(
    @InjectRepository(Member)
    private membersRepository: Repository<Member>,
    private storageService: StorageService,
  ) {}

  async createMember(
    createMemberDto: CreateMemberDto,
    imageBuffer: Buffer,
    originalName: string,
    mimeType: string,
  ): Promise<Member> {
    try {
      const imageUrl = await this.storageService.uploadBuffer(
        imageBuffer,
        originalName,
        mimeType,
      );

      const { smoker, alcoholic, ...restData } = createMemberDto;
      
      const memberData = {
        ...restData,
        image_url: imageUrl,
        smoker: smoker,
        alcoholic: alcoholic
      };
      
      console.log("TEST DATA : ", memberData);
      this.logger.log(`Creating member with data: ${JSON.stringify(memberData)}`);
      
      const member = this.membersRepository.create(memberData);

      return this.membersRepository.save(member);
    } catch (error) {
      this.logger.error(`Error creating member: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getMemberById(id: number): Promise<Member> {
    const member = await this.membersRepository.findOne({ where: { member_id: id } });
    if (!member) {
      throw new NotFoundException(`Member with ID ${id} not found`);
    }
    return member;
  }

  async getAllMembers(): Promise<Member[]> {
    return this.membersRepository.find();
  }
  async updateMemberImage(memberId: number, imageUrl: string): Promise<Member> {
    const member = await this.getMemberById(memberId);
    member.image_url = imageUrl;
    return this.membersRepository.save(member);
  }
  
  /**
   * Update member data
   * @param member Member object with updated data
   * @returns Updated member
   */
  async updateMember(member: Member): Promise<Member> {
    return this.membersRepository.save(member);
  }

  /**
   * Check if a member's profile is complete
   * @param memberId Member ID
   * @returns Profile completion status
   */
  async checkProfileStatus(memberId: number): Promise<{ isComplete: boolean; missingFields: string[] }> {
    try {
      const member = await this.getMemberById(memberId);
      const missingFields: string[] = [];
      
      // Check required fields for profile completion
      if (!member.tinggi_cm) missingFields.push('tinggi_cm');
      if (!member.berat_kg) missingFields.push('berat_kg');
      
      // You can add more required fields as needed
      if (member.smoker === undefined || member.smoker === null) missingFields.push('smoker');
      if (member.alcoholic === undefined || member.alcoholic === null) missingFields.push('alcoholic');
      
      return {
        isComplete: missingFields.length === 0,
        missingFields,
      };
    } catch (error) {
      this.logger.error(`Error checking profile status: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Check if a member exists and has contact information (phone and email)
   * @param memberId Member ID
   * @returns Member existence and contact info status
   */
  async checkMemberData(memberId: number): Promise<{ exists: boolean; hasContactInfo: boolean }> {
    try {
      // Try to find the member
      const member = await this.membersRepository.findOne({ where: { member_id: memberId } });
      
      // If member doesn't exist, return exists: false
      if (!member) {
        return {
          exists: false,
          hasContactInfo: false,
        };
      }
      
      // Check if phone and email are filled in
      const hasContactInfo = !!member.phone && !!member.email;
      
      return {
        exists: true,
        hasContactInfo,
      };
    } catch (error) {
      this.logger.error(`Error checking member data: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Update member profile
   * @param memberId Member ID
   * @param updateData Update data
   * @returns Updated member
   */
  async updateProfile(memberId: number, updateData: Partial<CreateMemberDto>): Promise<Member> {
    try {
      const member = await this.getMemberById(memberId);
      
      // Update member data
      Object.assign(member, updateData);
      
      this.logger.log(`Updating member ${memberId} with data: ${JSON.stringify(updateData)}`);
      return this.membersRepository.save(member);
    } catch (error) {
      this.logger.error(`Error updating member profile: ${error.message}`, error.stack);
      throw error;
    }
  }
}

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Body,
  BadRequestException,
  Logger,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { FaceRecognitionService } from './face-recognition.service';
import { FaceDetectionResponseDto } from './dto/face-detection-response.dto';
import { FaceRecognitionResponseDto } from './dto/face-recognition-response.dto';
import { VerifyMemberDto } from './dto/verify-member.dto';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('face-recognition')
@Controller('api/v1/face-recognition')
export class FaceRecognitionController {
  private readonly logger = new Logger(FaceRecognitionController.name);

  constructor(private readonly faceRecognitionService: FaceRecognitionService) {}

  /**
   * Endpoint for detecting faces in an image
   * @param file Image file
   * @returns Face detection response
   */
  @ApiOperation({ summary: 'Detect faces in an image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Image file to detect faces in',
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Image file (jpg, jpeg, png) - max 2MB',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Faces detected successfully',
    type: FaceDetectionResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Post('detect')
  @UseInterceptors(FileInterceptor('image', {
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB in bytes
    },
  }))
  async detectFaces(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<FaceDetectionResponseDto> {
    try {
      if (!file) {
        throw new BadRequestException('Image file is required');
      }

      const startTime = Date.now();
      
      // Detect faces in the image using buffer
      const result = await this.faceRecognitionService.detectFacesFromBuffer(
        file.buffer,
        file.originalname,
        file.mimetype
      );
      
      const processingTime = Date.now() - startTime;
      
      return {
        success: true,
        faces: result.faces,
        imageDimensions: result.imageDimensions,
        processingTime,
      };
    } catch (error) {
      this.logger.error(`Error in detectFaces: ${error.message}`, error.stack);
      return {
        success: false,
        faces: [],
        imageDimensions: { width: 0, height: 0 },
        error: error.message,
      };
    }
  }

  /**
   * Endpoint for comparing two faces
   * @param files Array of two image files
   * @returns Face recognition response
   */
  @ApiOperation({ summary: 'Compare two faces to determine if they match' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Two image files to compare',
    schema: {
      type: 'object',
      properties: {
        images: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Two image files (jpg, jpeg, png) - max 2MB each',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Faces compared successfully',
    type: FaceRecognitionResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Post('compare')
  @UseInterceptors(FilesInterceptor('images', 2, {
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB in bytes
    },
  }))
  async compareFaces(
    @UploadedFiles() files: Array<Express.Multer.File>,
  ): Promise<FaceRecognitionResponseDto> {
    try {
      if (!files || files.length !== 2) {
        throw new BadRequestException('Two image files are required');
      }

      const startTime = Date.now();
      
      // Compare faces in the two images using buffers
      const result = await this.faceRecognitionService.compareFacesFromBuffers(
        files[0].buffer,
        files[1].buffer,
        files[0].originalname,
        files[1].originalname,
        files[0].mimetype,
        files[1].mimetype
      );
      
      const processingTime = Date.now() - startTime;
      
      return {
        success: true,
        match: result.match,
        similarity: result.similarity,
        confidence: result.confidence,
        processingTime,
      };
    } catch (error) {
      this.logger.error(`Error in compareFaces: ${error.message}`, error.stack);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Endpoint for verifying if a face matches a reference face
   * @param file Image file to verify
   * @param referenceImagePath Path to the reference face image
   * @returns Face recognition response
   */
  @ApiOperation({ summary: 'Verify if a face matches a reference face' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Image file to verify against a reference image',
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Image file (jpg, jpeg, png) - max 2MB',
        },
        referenceImagePath: {
          type: 'string',
          description: 'Path to the reference image',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Face verification completed',
    type: FaceRecognitionResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Post('verify')
  @UseInterceptors(FileInterceptor('image', {
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB in bytes
    },
  }))
  async verifyFace(
    @UploadedFile() file: Express.Multer.File,
    @Body('referenceImagePath') referenceImagePath: string,
  ): Promise<FaceRecognitionResponseDto> {
    try {
      if (!file) {
        throw new BadRequestException('Image file is required');
      }
      
      if (!referenceImagePath) {
        throw new BadRequestException('Reference image path is required');
      }

      const startTime = Date.now();
      
      // Verify face using buffer
      // For reference image, we'll need to download it from the GCS URL
      const result = await this.faceRecognitionService.verifyFaceFromBuffer(
        file.buffer,
        referenceImagePath,
        file.originalname,
        file.mimetype
      );
      
      const processingTime = Date.now() - startTime;
      
      return {
        success: true,
        match: result.match,
        similarity: result.similarity,
        confidence: result.confidence,
        processingTime,
      };
    } catch (error) {
      this.logger.error(`Error in verifyFace: ${error.message}`, error.stack);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Endpoint for verifying if a face matches a member's face
   * @param file Image file to verify
   * @param memberId Member ID to verify against
   * @returns Face recognition response
   */
  @ApiOperation({ summary: 'Verify if a face matches a member\'s face' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Image file to verify against a member\'s face along with required member data',
    schema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Image file (jpg, jpeg, png) - max 2MB',
        },
        tinggi_cm: { type: 'number', description: 'Height in cm' },
        berat_kg: { type: 'number', description: 'Weight in kg' },
        phone: { type: 'string', description: 'Phone number' },
        email: { type: 'string', description: 'Email address' },
        bank_name: { type: 'string', description: 'Bank name' },
        account_number: { type: 'string', description: 'Account number' },
        account_beneficiary: { type: 'string', description: 'Account beneficiary name' },
        disease: { type: 'string', description: 'Disease information' },
        sistol: { type: 'number', description: 'Systolic blood pressure' },
        diastol: { type: 'number', description: 'Diastolic blood pressure' },
        smoker: { type: 'string', enum: ['true', 'false'], description: 'Whether the member is a smoker' },
        alcoholic: { type: 'string', enum: ['true', 'false'], description: 'Whether the member consumes alcohol' },
      },
      required: ['image'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Member verification completed',
    type: FaceRecognitionResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @Post('verify-member/:memberId')
  @UseInterceptors(FileInterceptor('image', {
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB in bytes
    },
  }))
  async verifyMember(
    @UploadedFile() file: Express.Multer.File,
    @Body() verifyMemberDto: VerifyMemberDto,
    @Param('memberId', ParseIntPipe) memberId: number,
  ): Promise<FaceRecognitionResponseDto> {
    try {
      if (!file) {
        throw new BadRequestException('Image file is required');
      }

      const startTime = Date.now();
      
      // Update member data with the provided information
      await this.faceRecognitionService.updateMemberData(memberId, verifyMemberDto);
      
      // Verify face against member's face image
      const result = await this.faceRecognitionService.verifyMemberFace(
        file.buffer,
        memberId,
        file.originalname,
        file.mimetype
      );
      
      const processingTime = Date.now() - startTime;
      
      return {
        success: true,
        match: result.match,
        similarity: result.similarity,
        confidence: result.confidence,
        processingTime,
      };
    } catch (error) {
      this.logger.error(`Error in verifyMember: ${error.message}`, error.stack);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

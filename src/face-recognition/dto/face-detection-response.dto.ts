import { DetectedFace } from '../interfaces/face-detection.interface';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for face detection response
 */
export class FaceDetectionResponseDto {
  /**
   * Whether the operation was successful
   */
  @ApiProperty({
    description: 'Whether the operation was successful',
    example: true,
  })
  success: boolean;
  
  /**
   * Array of detected faces
   */
  @ApiProperty({
    description: 'Array of detected faces',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        boundingBox: {
          type: 'object',
          properties: {
            topLeft: {
              type: 'array',
              items: { type: 'number' },
              example: [100, 50],
            },
            bottomRight: {
              type: 'array',
              items: { type: 'number' },
              example: [200, 150],
            },
          },
        },
        confidence: {
          type: 'number',
          example: 0.98,
        },
      },
    },
  })
  faces: DetectedFace[];
  
  /**
   * Original image dimensions
   */
  @ApiProperty({
    description: 'Original image dimensions',
    example: { width: 640, height: 480 },
  })
  imageDimensions: {
    width: number;
    height: number;
  };
  
  /**
   * Error message if any
   */
  @ApiPropertyOptional({
    description: 'Error message if the operation failed',
    example: 'Failed to detect faces in the image',
  })
  error?: string;
  
  /**
   * Processing time in milliseconds
   */
  @ApiPropertyOptional({
    description: 'Processing time in milliseconds',
    example: 235,
  })
  processingTime?: number;
}

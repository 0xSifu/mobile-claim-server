import { Injectable, Logger } from '@nestjs/common';
import { Storage } from '@google-cloud/storage';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

@Injectable()
export class StorageService {
  private storage: Storage;
  private bucket: string;
  private readonly logger = new Logger(StorageService.name);

  constructor() {
    // Initialize Google Cloud Storage
    try {
      // Use the credentials file path from the environment or use the specific path
      const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || 
        '';
      
      this.logger.log(`Using Google Cloud credentials from: ${credentialsPath}`);
      
      this.storage = new Storage({
        keyFilename: credentialsPath
      });
      
      // Set the bucket name
      this.bucket = process.env.GCS_BUCKET_NAME || 'face-recog-stg';
      
      this.logger.log(`Google Cloud Storage initialized with bucket: ${this.bucket}`);
    } catch (error) {
      this.logger.error(`Failed to initialize Google Cloud Storage: ${error.message}`);
      throw error;
    }
  }

  /**
   * Upload a file to Google Cloud Storage
   * @param filePath Local file path
   * @returns Public URL of the uploaded file
   */
  async uploadFile(filePath: string): Promise<string> {
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }
      
      // Generate a unique filename to avoid collisions
      const fileName = path.basename(filePath);
      const uniqueFileName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}-${fileName}`;
      
      this.logger.log(`Uploading file ${filePath} to GCS as ${uniqueFileName}`);
      
      // Upload the file to GCS
      await this.storage.bucket(this.bucket).upload(filePath, {
        destination: uniqueFileName,
        metadata: {
          cacheControl: 'public, max-age=31536000',
        },
        // Don't set ACLs at all when uniform bucket-level access is enabled
      });
      
      // Generate a signed URL that expires after 7 days
      const [signedUrl] = await this.storage.bucket(this.bucket).file(uniqueFileName).getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
      });
      
      this.logger.log(`File uploaded successfully with signed URL: ${signedUrl}`);
      
      return signedUrl;
    } catch (error) {
      this.logger.error(`Error uploading file to GCS: ${error.message}`);
      throw error;
    }
  }
  
  /**
   * Upload a buffer directly to Google Cloud Storage
   * @param buffer File buffer
   * @param originalName Original file name
   * @param mimeType MIME type of the file
   * @returns Public URL of the uploaded file
   */
  async uploadBuffer(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    try {
      // Generate a unique filename to avoid collisions
      const uniqueFileName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}-${originalName}`;
      
      this.logger.log(`Uploading buffer to GCS as ${uniqueFileName}`);
      
      // Create a file in the bucket
      const file = this.storage.bucket(this.bucket).file(uniqueFileName);
      
      // Upload the buffer
      await file.save(buffer, {
        metadata: {
          contentType: mimeType,
          cacheControl: 'public, max-age=31536000',
        },
        // Don't set ACLs at all when uniform bucket-level access is enabled
      });
      
      // Generate a signed URL that expires after 7 days
      const [signedUrl] = await file.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
      });
      
      this.logger.log(`Buffer uploaded successfully with signed URL: ${signedUrl}`);
      
      return signedUrl;
    } catch (error) {
      this.logger.error(`Error uploading file to GCS: ${error.message}`);
      throw error;
    }
  }

  /**
   * Download a file from Google Cloud Storage
   * @param fileUrl Public URL of the file
   * @param destinationPath Local destination path
   * @returns Local file path
   */
  async downloadFile(fileUrl: string, destinationPath: string): Promise<string> {
    try {
      // Extract the file name from the URL
      const fileName = fileUrl.split('/').pop();
      
      if (!fileName) {
        throw new Error(`Invalid file URL: ${fileUrl}`);
      }
      
      // Create the destination directory if it doesn't exist
      const destinationDir = path.dirname(destinationPath);
      if (!fs.existsSync(destinationDir)) {
        fs.mkdirSync(destinationDir, { recursive: true });
      }
      
      this.logger.log(`Downloading file ${fileName} from GCS to ${destinationPath}`);
      
      // Download the file
      await this.storage.bucket(this.bucket).file(fileName).download({
        destination: destinationPath,
      });
      
      this.logger.log(`File downloaded successfully to ${destinationPath}`);
      
      return destinationPath;
    } catch (error) {
      this.logger.error(`Error downloading file from GCS: ${error.message}`);
      throw error;
    }
  }
}

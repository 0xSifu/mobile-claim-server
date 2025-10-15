<p align="center">
  <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" />
</p>

# Face Recognition API

A NestJS-based API for face detection and recognition using TensorFlow.js. This API provides endpoints for detecting faces in images and comparing faces for identity verification.

## Features

- **Face Detection**: Detect and locate faces in images
- **Face Recognition**: Compare faces to determine if they match
- **High Accuracy**: Powered by TensorFlow.js and pre-trained models
- **REST API**: Simple HTTP endpoints for integration with any application
- **Swagger Documentation**: Interactive API documentation with Swagger UI

## Technology Stack

- **NestJS**: Progressive Node.js framework
- **TensorFlow.js**: Machine learning library for JavaScript
- **BlazeFace**: Lightweight face detector model
- **Face++ API**: For accurate face comparison and recognition
- **Google Cloud Storage**: For storing uploaded images

## Project setup

```bash
# Install dependencies
$ npm install

# Copy example environment file
$ cp .env.example .env

# Edit .env file with your configuration
$ nano .env
```

## Database setup

The application uses PostgreSQL for storing member data. A Docker Compose file is included for easy setup:

```bash
# Start PostgreSQL database
$ docker-compose up -d

# Check if the container is running
$ docker-compose ps
```

The database will be initialized with the required tables when first started.

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## API Endpoints

### Face Recognition

- `POST /api/v1/face-recognition/detect`: Detect faces in an image (max 2MB)
- `POST /api/v1/face-recognition/compare`: Compare faces in two images (max 2MB each)
- `POST /api/v1/face-recognition/verify`: Verify a face against a reference image (max 2MB)
- `POST /api/v1/face-recognition/verify-member/:memberId`: Verify a face against a member's stored image (max 2MB)

### Member Management

- `POST /api/v1/members`: Create a new member with face image
- `GET /api/v1/members`: Get all members
- `GET /api/v1/members/:id`: Get member by ID

### File Size Limitation

All image files must be 2MB or smaller due to Face++ API limitations. Larger files will be rejected with a 400 Bad Request error.

### Face Detection

**Endpoint:** `POST /api/v1/face-recognition/detect`

**Description:** Detects faces in an uploaded image and returns their locations and confidence scores.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `image`: Image file (jpg, jpeg, png)

**Response:**
```json
{
  "success": true,
  "faces": [
    {
      "boundingBox": {
        "topLeft": [x, y],
        "bottomRight": [x, y]
      },
      "confidence": 0.98
    }
  ],
  "imageDimensions": {
    "width": 640,
    "height": 480
  },
  "processingTime": 235
}
```

### Face Comparison

**Endpoint:** `POST /api/v1/face-recognition/compare`

**Description:** Compares two faces to determine if they match.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `images`: Two image files (jpg, jpeg, png)

**Response:**
```json
{
  "success": true,
  "match": true,
  "similarity": 0.87,
  "confidence": 0.92,
  "processingTime": 450
}
```

### Face Verification

**Endpoint:** `POST /api/v1/face-recognition/verify`

**Description:** Verifies if a face matches a reference face.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `image`: Image file (jpg, jpeg, png)
  - `referenceImagePath`: Path to the reference image

**Response:**
```json
{
  "success": true,
  "match": true,
  "similarity": 0.85,
  "confidence": 0.89,
  "processingTime": 420
}
```

## Swagger Documentation

The API includes interactive documentation using Swagger UI. After starting the application, you can access the documentation at:

```
http://localhost:3000/api/docs
```

The Swagger UI provides:
- Interactive exploration of API endpoints
- Request/response examples
- Try-it-out functionality to test endpoints directly
- Schema definitions for all models

## Face++ API Integration

The API uses Face++ for accurate face comparison. To set up your Face++ API credentials:

1. Create a Face++ account at [faceplusplus.com](https://www.faceplusplus.com/)

2. Create an API Key and API Secret in the Face++ console

3. Update the configuration in `src/config/facepp.config.ts` with your credentials:

```typescript
export const facePPConfig = {
  apiKey: 'YOUR_FACE_PLUS_PLUS_API_KEY',
  apiSecret: 'YOUR_FACE_PLUS_PLUS_API_SECRET',
  endpoint: 'https://api-us.faceplusplus.com/facepp/v3/compare'
};
```

4. The API will automatically use Face++ for face comparison, with a fallback to the local BlazeFace model if the Face++ API is unavailable or returns an error.

### Member Management

#### Create Member

**Endpoint:** `POST /api/v1/members`

**Description:** Creates a new member with face image and optional details.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `image`: Face image file (jpg, jpeg, png) - required
  - `nama_member`: Member name - optional
  - `gender`: Gender (M/F) - optional
  - `dob`: Date of birth (YYYY-MM-DD) - optional
  - `tinggi_cm`: Height in cm - optional
  - `berat_kg`: Weight in kg - optional
  - `smoker`: Whether the member is a smoker (true/false) - optional
  - `alcoholic`: Whether the member consumes alcohol (true/false) - optional

**Response:**
```json
{
  "member_id": 1,
  "nama_member": "John Doe",
  "gender": "M",
  "dob": "1990-01-01",
  "tinggi_cm": 175,
  "berat_kg": 70,
  "smoker": false,
  "alcoholic": false,
  "image_url": "https://storage.cloud.google.com/face-recog-stg/..."
}
```

#### Verify Member

**Endpoint:** `POST /api/v1/face-recognition/verify-member/:memberId`

**Description:** Verifies if a face matches the stored face of a member.

**Request:**
- Content-Type: `multipart/form-data`
- Path Parameter: `memberId` - ID of the member to verify against
- Body:
  - `image`: Face image file (jpg, jpeg, png)

**Response:**
```json
{
  "success": true,
  "match": true,
  "similarity": 0.92,
  "confidence": 0.92,
  "processingTime": 1234
}
```

### Face++ API Features

- **High Accuracy**: Face++ provides industry-leading face recognition accuracy
- **Fast Processing**: Cloud-based processing for quick results
- **Fallback Mechanism**: The API will automatically fall back to local processing if the Face++ API is unavailable

## Google Cloud Storage Integration

The API uses Google Cloud Storage to store uploaded images. To set up GCS:

1. Create a Google Cloud account and project
2. Create a storage bucket named `face-recog-stg` (or update the environment variable)
3. No need to configure public access:
   - The API now uses signed URLs instead of public access
   - Signed URLs provide temporary, secure access to private objects
   - URLs will expire after 7 days by default
   - Keep "Public Access Prevention" enabled for better security
4. Create a service account with Storage Admin permissions
5. Download the service account key JSON file
6. Set the environment variables in your `.env` file:

```
GOOGLE_APPLICATION_CREDENTIALS=/path/to/your-service-account-key.json
GCS_BUCKET_NAME=face-recog-stg
```

When images are uploaded to the API, they will be:
1. Processed in memory (no local storage used)
2. Uploaded directly to Google Cloud Storage
3. Temporary files are only created when needed for Face++ API processing and are immediately deleted afterward

### Troubleshooting GCS Integration

#### URL Access Issues

If you're having trouble accessing the image URLs returned by the API:

1. Remember that the URLs are now signed URLs that expire after 7 days
2. If you need longer-lived URLs, you can modify the expiration time in the `getSignedUrl` method
3. For permanent public access, you would need to:
   - Disable Public Access Prevention on your project
   - Grant the "Storage Object Viewer" role to "allUsers" at the bucket level
   - Modify the code to return public URLs instead of signed URLs

#### Authentication Errors

If you see errors related to authentication:

1. Verify your service account key file exists at the path specified in `GOOGLE_APPLICATION_CREDENTIALS`
2. Make sure the service account has the "Storage Admin" role
3. Check that the project ID in the service account key matches the project containing your bucket

## Usage Examples

### Using cURL

**Detect Faces:**
```bash
curl -X POST http://localhost:3000/api/v1/face-recognition/detect \
  -F "image=@/path/to/image.jpg"
```

**Compare Faces:**
```bash
curl -X POST http://localhost:3000/api/v1/face-recognition/compare \
  -F "images=@/path/to/image1.jpg" \
  -F "images=@/path/to/image2.jpg"
```

**Verify Face:**
```bash
curl -X POST http://localhost:3000/api/v1/face-recognition/verify \
  -F "image=@/path/to/image.jpg" \
  -F "referenceImagePath=/path/to/reference.jpg"
```

### Using JavaScript Fetch API

```javascript
// Detect faces example
const formData = new FormData();
formData.append('image', imageFile);

fetch('http://localhost:3000/api/v1/face-recognition/detect', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));
```

## License

This project is [MIT licensed](LICENSE).

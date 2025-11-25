# S3 Image Storage Integration Guide

This guide shows how to integrate AWS S3 for image storage instead of local file storage.

## Why Use S3?

- ✅ Unlimited storage
- ✅ High availability and durability
- ✅ Works with multiple server instances
- ✅ Built-in CDN with CloudFront
- ✅ Automatic backups and versioning
- ✅ Cost-effective (~$0.023/GB/month)

## Prerequisites

1. AWS Account with S3 access
2. AWS access keys configured

## Step 1: Install AWS SDK

```bash
cd backend
npm install aws-sdk
```

## Step 2: Create S3 Bucket

```bash
# Using AWS CLI
aws s3 mb s3://image-to-ad-uploads-prod --region us-east-1

# Configure CORS
aws s3api put-bucket-cors --bucket image-to-ad-uploads-prod --cors-configuration file://s3-cors.json
```

Create `s3-cors.json`:
```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["*"],
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "MaxAgeSeconds": 3000
    }
  ]
}
```

## Step 3: Update Backend Code

Replace the upload handling in `backend/server.js`:

```javascript
const AWS = require('aws-sdk');
const multer = require('multer');
const multerS3 = require('multer-s3');

// Configure AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

const s3 = new AWS.S3();

// Configure multer to upload to S3
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.S3_BUCKET_NAME || 'image-to-ad-uploads-prod',
    acl: 'public-read',
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, 'uploads/' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Update upload endpoint
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // S3 URL is automatically available
    const imageUrl = req.file.location;
    
    res.json({
      success: true,
      message: 'Image uploaded successfully',
      imageUrl: imageUrl,
      filename: req.file.key
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});
```

## Step 4: Environment Variables

Add to `.env` or set in AWS:

```bash
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
S3_BUCKET_NAME=image-to-ad-uploads-prod
```

## Step 5: Install multer-s3

```bash
cd backend
npm install multer-s3
```

## Step 6: Update package.json

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "multer": "^1.4.5-lts.1",
    "multer-s3": "^3.0.1",
    "aws-sdk": "^2.1450.0",
    "cors": "^2.8.5"
  }
}
```

## Step 7: Deploy

After making changes, redeploy your application:

```bash
# If using Elastic Beanstalk
eb deploy

# If using EC2
# SSH into your instance and pull changes
git pull
npm install
pm2 restart image-to-ad-backend
```

## CloudFront CDN (Optional but Recommended)

### Step 1: Create CloudFront Distribution

```bash
aws cloudfront create-distribution \
  --origin-domain-name image-to-ad-uploads-prod.s3.amazonaws.com \
  --default-root-object index.html
```

### Step 2: Update Image URLs

Instead of using S3 URLs directly, use CloudFront URLs:

```javascript
const CLOUDFRONT_URL = process.env.CLOUDFRONT_URL || 'https://d111111abcdef8.cloudfront.net';

app.post('/api/upload', upload.single('image'), (req, res) => {
  const imageUrl = `${CLOUDFRONT_URL}/${req.file.key}`;
  res.json({
    success: true,
    imageUrl: imageUrl
  });
});
```

## Lifecycle Policies (Cost Optimization)

Delete old images automatically:

```json
{
  "Rules": [
    {
      "Id": "DeleteOldUploads",
      "Status": "Enabled",
      "Prefix": "uploads/",
      "Expiration": {
        "Days": 90
      }
    }
  ]
}
```

Apply policy:
```bash
aws s3api put-bucket-lifecycle-configuration \
  --bucket image-to-ad-uploads-prod \
  --lifecycle-configuration file://lifecycle.json
```

## Security Best Practices

### 1. Use IAM Role (Recommended for EC2/ECS)

Instead of access keys, use IAM roles:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::image-to-ad-uploads-prod/*"
    }
  ]
}
```

Attach this policy to your EC2 instance role.

### 2. Remove Access Keys from Code

When using IAM roles, remove AWS credentials:

```javascript
// AWS SDK will automatically use IAM role credentials
const s3 = new AWS.S3({
  region: process.env.AWS_REGION || 'us-east-1'
});
```

### 3. Enable Versioning

```bash
aws s3api put-bucket-versioning \
  --bucket image-to-ad-uploads-prod \
  --versioning-configuration Status=Enabled
```

## Testing

```bash
# Test upload
curl -X POST http://localhost:8080/api/upload \
  -F "image=@test-image.jpg"

# Should return S3 URL
{
  "success": true,
  "imageUrl": "https://image-to-ad-uploads-prod.s3.amazonaws.com/uploads/1234567890.jpg"
}
```

## Cost Estimate

**S3 Storage**: ~$0.023/GB/month
**S3 Requests**: ~$0.005/1000 requests
**Data Transfer**: First 1GB free, then ~$0.09/GB

**Example**: 1000 images (500MB), 10,000 requests/month
- Storage: $0.01
- Requests: $0.05
- Transfer: $0.45 (5GB)
**Total**: ~$0.51/month

## Troubleshooting

**Error: Access Denied**
```bash
# Check bucket policy and CORS configuration
aws s3api get-bucket-cors --bucket image-to-ad-uploads-prod
```

**Error: Cannot find module 'aws-sdk'**
```bash
npm install aws-sdk multer-s3
```

**Images not loading**
- Check bucket is public or CloudFront is configured
- Verify CORS settings
- Check browser console for errors

## Migration from Local Storage

If you already have images in local storage:

```bash
# Sync local uploads to S3
aws s3 sync ./uploads s3://image-to-ad-uploads-prod/uploads/
```

---

For more information, see the [AWS S3 documentation](https://docs.aws.amazon.com/s3/).

# AI Integration Guide - Image-to-Ad Generator

This guide explains how to integrate AI to generate dynamic ad content based on uploaded images.

## AI Features

- 🤖 **Image Analysis**: Automatically detect objects, colors, mood, and context
- ✍️ **Dynamic Copy Generation**: Create headlines, descriptions, and CTAs based on image content
- 🎨 **Smart Styling**: Suggest colors and layouts that match the image
- 🎯 **Target Audience Detection**: Identify who the ad should target
- 🏷️ **Industry Detection**: Determine the most suitable ad category

## Prerequisites

1. **OpenAI API Key** (Recommended)
   - Sign up at https://platform.openai.com/
   - Get API key from https://platform.openai.com/api-keys
   - GPT-4 Vision for image analysis
   - GPT-4 for copy generation

2. **Alternative: Google Cloud Vision API**
   - For image analysis only
   - Cheaper option but requires separate text generation

3. **Alternative: AWS Rekognition + Bedrock**
   - AWS-native solution
   - Good if already using AWS infrastructure

## Quick Setup with OpenAI

### Step 1: Install Dependencies

```bash
cd backend
npm install openai axios sharp
```

### Step 2: Set Environment Variables

Create `.env` file in backend:
```bash
OPENAI_API_KEY=sk-your-api-key-here
OPENAI_MODEL=gpt-4-vision-preview
```

### Step 3: Use the Updated Server

The AI-integrated version is now in `backend/server-ai.js`. To use it:

```bash
# Backup original
mv server.js server-original.js

# Use AI version
cp server-ai.js server.js

# Or directly:
npm start
```

## How It Works

### 1. Image Upload & Analysis
```javascript
User uploads image → Backend receives it → AI analyzes:
- Objects detected (e.g., "laptop, coffee, desk")
- Dominant colors (e.g., "blue, white, silver")
- Mood/tone (e.g., "professional, modern, clean")
- Context (e.g., "workspace, technology, productivity")
```

### 2. Ad Content Generation
```javascript
AI generates based on analysis:
- Headline: Catchy, relevant to image content
- Description: Compelling copy that matches the product/service
- CTA: Action-oriented button text
- Target audience: Who should see this ad
- Suggested style: Colors and layout recommendations
```

### 3. Template Matching
```javascript
System matches AI suggestions to templates:
- Professional images → Business template
- Vibrant colors → Bold template
- Minimalist → Clean template
- Sale/promotion keywords → Sale template
```

## API Endpoints

### POST `/api/upload-and-analyze`
Upload image and get AI analysis

**Request:**
```bash
curl -X POST http://localhost:8080/api/upload-and-analyze \
  -F "image=@photo.jpg"
```

**Response:**
```json
{
  "success": true,
  "imageUrl": "http://localhost:8080/uploads/123.jpg",
  "analysis": {
    "objects": ["laptop", "coffee", "notebook"],
    "colors": ["#2563eb", "#ffffff", "#1f2937"],
    "mood": "professional",
    "context": "workspace productivity",
    "suggestedIndustry": "technology/business"
  },
  "aiGenerated": {
    "headline": "Boost Your Productivity",
    "description": "The perfect workspace setup for maximum efficiency",
    "cta": "Get Started",
    "targetAudience": "professionals, remote workers"
  }
}
```

### POST `/api/generate-ai-ad`
Generate complete ad with AI content

**Request:**
```json
{
  "imageUrl": "http://localhost:8080/uploads/123.jpg",
  "templateId": 1,
  "customPrompt": "Make it fun and energetic" // optional
}
```

**Response:**
```json
{
  "success": true,
  "ad": {
    "imageUrl": "...",
    "headline": "AI-generated headline",
    "description": "AI-generated description",
    "cta": "AI-generated CTA",
    "style": { /* template style */ },
    "metadata": {
      "detectedObjects": [...],
      "suggestedAudience": "...",
      "confidence": 0.95
    }
  }
}
```

### POST `/api/generate-ai-variations`
Generate multiple AI-powered variations

**Request:**
```json
{
  "imageUrl": "http://localhost:8080/uploads/123.jpg",
  "count": 5 // optional, default 3
}
```

**Response:**
```json
{
  "success": true,
  "variations": [
    {
      "id": 1,
      "headline": "Variation 1 headline",
      "description": "...",
      "style": "professional"
    },
    // ... more variations
  ]
}
```

## Cost Considerations

### OpenAI Pricing (as of 2024)
- **GPT-4 Vision**: ~$0.01 per image analysis
- **GPT-4 Text**: ~$0.03 per 1K tokens (~ 750 words)
- **Cost per ad generation**: ~$0.015 - $0.02

**Monthly estimates:**
- 100 ads/month: ~$2
- 1,000 ads/month: ~$20
- 10,000 ads/month: ~$200

### Cost Optimization Strategies

1. **Caching**: Store analysis results
2. **Batch Processing**: Analyze multiple images at once
3. **Use GPT-3.5**: Cheaper alternative for simple cases
4. **Rate Limiting**: Prevent abuse

## Configuration Options

### AI Prompt Customization

Edit `backend/ai-config.js`:

```javascript
module.exports = {
  analysisPrompt: `Analyze this image for advertising...`,
  toneOptions: ['professional', 'casual', 'luxury', 'urgent'],
  maxTokens: 500,
  temperature: 0.7, // 0.0 = deterministic, 1.0 = creative
  industries: ['technology', 'fashion', 'food', 'real-estate', 'auto']
};
```

### Template Matching Rules

Configure in `backend/ai-template-matcher.js`:

```javascript
const rules = {
  'technology': ['Professional Service', 'Minimalist Elegance'],
  'fashion': ['Bold & Vibrant', 'Premium Product Launch'],
  'food': ['Seasonal Sale', 'Bold & Vibrant']
};
```

## Testing

### Test AI Integration Locally

```bash
# Start backend with AI
cd backend
npm start

# Test image analysis
curl -X POST http://localhost:8080/api/upload-and-analyze \
  -F "image=@test-image.jpg"

# Test AI ad generation
curl -X POST http://localhost:8080/api/generate-ai-ad \
  -H "Content-Type: application/json" \
  -d '{
    "imageUrl": "http://localhost:8080/uploads/test.jpg",
    "templateId": 1
  }'
```

### Frontend Testing

The frontend automatically uses AI endpoints when available. No changes needed!

## Advanced Features

### 1. Multi-Language Support

```javascript
// Add to request
{
  "imageUrl": "...",
  "language": "es", // Spanish
  "region": "US"
}
```

### 2. Brand Voice Consistency

```javascript
// Add brand guidelines
{
  "imageUrl": "...",
  "brandVoice": {
    "tone": "friendly",
    "keywords": ["innovative", "reliable"],
    "avoid": ["cheap", "discount"]
  }
}
```

### 3. A/B Testing Variations

```javascript
// Generate variants for testing
{
  "imageUrl": "...",
  "variations": {
    "count": 5,
    "testDimensions": ["headline", "cta"]
  }
}
```

## Troubleshooting

### Error: "OpenAI API key not found"
```bash
# Check .env file exists
cat backend/.env

# Add key
echo "OPENAI_API_KEY=sk-your-key" >> backend/.env

# Restart server
npm start
```

### Error: "Rate limit exceeded"
```javascript
// Add rate limiting
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', apiLimiter);
```

### Error: "Image too large for analysis"
```javascript
// Add image compression
const sharp = require('sharp');

const compressImage = async (buffer) => {
  return await sharp(buffer)
    .resize(1024, 1024, { fit: 'inside' })
    .jpeg({ quality: 80 })
    .toBuffer();
};
```

## Production Deployment

### Environment Variables for AWS

```bash
# Elastic Beanstalk
eb setenv OPENAI_API_KEY=sk-your-key OPENAI_MODEL=gpt-4-vision-preview

# EC2
echo "OPENAI_API_KEY=sk-your-key" >> /home/ubuntu/.env
pm2 restart all --update-env

# ECS (in task definition)
{
  "environment": [
    {
      "name": "OPENAI_API_KEY",
      "value": "sk-your-key"
    }
  ]
}
```

### Using AWS Secrets Manager (Recommended)

```javascript
const AWS = require('aws-sdk');
const secretsManager = new AWS.SecretsManager();

const getSecret = async () => {
  const data = await secretsManager.getSecretValue({ 
    SecretId: 'openai-api-key' 
  }).promise();
  return JSON.parse(data.SecretString).OPENAI_API_KEY;
};
```

## Monitoring

### Log AI Usage

```javascript
const logAIUsage = async (imageUrl, tokens, cost) => {
  await db.insert({
    timestamp: new Date(),
    imageUrl,
    tokensUsed: tokens,
    estimatedCost: cost,
    model: 'gpt-4-vision'
  });
};
```

### CloudWatch Metrics

```javascript
const cloudwatch = new AWS.CloudWatch();

await cloudwatch.putMetricData({
  Namespace: 'ImageToAd',
  MetricData: [{
    MetricName: 'AIGenerationLatency',
    Value: latency,
    Unit: 'Milliseconds'
  }]
}).promise();
```

## Next Steps

1. ✅ Get OpenAI API key
2. ✅ Update backend with AI integration
3. ✅ Test locally
4. ✅ Deploy to production
5. ✅ Monitor usage and costs
6. ✅ Fine-tune prompts based on results

## Alternative: Google Cloud Vision

If you prefer Google's API:

```bash
npm install @google-cloud/vision

# Set credentials
export GOOGLE_APPLICATION_CREDENTIALS="path/to/key.json"
```

See `deployment/google-vision-integration.js` for implementation example.

---

**Ready to make your ads intelligent?** Start with the Quick Setup above!

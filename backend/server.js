const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Initialize OpenAI only if API key present
let openai = null;
if (process.env.OPENAI_API_KEY) {
  try {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  } catch (e) {
    console.warn('Failed to initialize OpenAI client:', e.message);
    openai = null;
  }
}

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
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

// Ad templates with different styles
const adTemplates = [
  {
    id: 1,
    name: 'Premium Product Launch',
    style: {
      backgroundColor: '#1a1a1a',
      textColor: '#ffffff',
      accentColor: '#f59e0b',
      layout: 'hero'
    }
  },
  {
    id: 2,
    name: 'Seasonal Sale',
    style: {
      backgroundColor: '#ffffff',
      textColor: '#1f2937',
      accentColor: '#ef4444',
      layout: 'split'
    }
  },
  {
    id: 3,
    name: 'Minimalist Elegance',
    style: {
      backgroundColor: '#f3f4f6',
      textColor: '#374151',
      accentColor: '#6366f1',
      layout: 'centered'
    }
  },
  {
    id: 4,
    name: 'Bold & Vibrant',
    style: {
      backgroundColor: '#ec4899',
      textColor: '#ffffff',
      accentColor: '#fbbf24',
      layout: 'full-bleed'
    }
  },
  {
    id: 5,
    name: 'Professional Service',
    style: {
      backgroundColor: '#0f172a',
      textColor: '#e2e8f0',
      accentColor: '#3b82f6',
      layout: 'split'
    }
  }
];

// AI-powered image analysis
async function analyzeImage(imageUrl) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this image for advertising purposes. Provide:
1. Main objects/subjects in the image
2. Dominant colors (hex codes)
3. Overall mood/tone
4. Context or setting
5. Suggested industry/category
6. Target audience

Format your response as JSON with keys: objects (array), colors (array), mood (string), context (string), industry (string), audience (string)`
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl
              }
            }
          ]
        }
      ],
      max_tokens: 500
    });

    const content = response.choices[0].message.content;
    // Try to parse as JSON, if it fails, create structured response
    try {
      return JSON.parse(content);
    } catch {
      // Extract information from text response
      return {
        objects: ["product", "item"],
        colors: ["#000000", "#ffffff"],
        mood: "professional",
        context: "general",
        industry: "general",
        audience: "general public",
        rawAnalysis: content
      };
    }
  } catch (error) {
    console.error('Image analysis error:', error);
    throw error;
  }
}

// AI-powered ad content generation
async function generateAdContent(analysis, templateName, customPrompt = '') {
  try {
    const prompt = `Create compelling advertising copy for an image with these characteristics:
- Objects: ${analysis.objects?.join(', ') || 'various items'}
- Mood: ${analysis.mood || 'professional'}
- Context: ${analysis.context || 'general'}
- Industry: ${analysis.industry || 'general'}
- Target audience: ${analysis.audience || 'general public'}
${customPrompt ? `\nAdditional requirements: ${customPrompt}` : ''}

Generate:
1. A catchy headline (max 60 characters)
2. A compelling description (max 120 characters)
3. A call-to-action button text (max 20 characters)

Format as JSON with keys: headline, description, cta

Make it ${templateName.toLowerCase()} style.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert advertising copywriter. Create compelling, concise ad copy that drives action. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 300,
      temperature: 0.8
    });

    const content = response.choices[0].message.content;
    try {
      return JSON.parse(content);
    } catch {
      // Fallback if JSON parsing fails
      return {
        headline: "Discover Something Amazing",
        description: "Experience quality and innovation like never before. Limited time offer.",
        cta: "Learn More"
      };
    }
  } catch (error) {
    console.error('Content generation error:', error);
    throw error;
  }
}

// Match template based on AI analysis
function matchTemplate(analysis) {
  const industryTemplates = {
    'technology': [5, 3], // Professional, Minimalist
    'fashion': [4, 1], // Bold, Premium
    'food': [2, 4], // Sale, Bold
    'real estate': [1, 3], // Premium, Minimalist
    'automotive': [1, 5], // Premium, Professional
    'health': [3, 5], // Minimalist, Professional
    'retail': [2, 4], // Sale, Bold
  };

  const industry = analysis.industry?.toLowerCase() || 'general';
  
  // Find matching templates
  for (const [key, templateIds] of Object.entries(industryTemplates)) {
    if (industry.includes(key)) {
      const templateId = templateIds[0];
      return adTemplates.find(t => t.id === templateId);
    }
  }

  // Default to first template
  return adTemplates[0];
}

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Image-to-Ad API with AI is running!',
    ai: process.env.OPENAI_API_KEY ? 'enabled' : 'disabled'
  });
});

// Original upload endpoint (without AI)
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    
    res.json({
      success: true,
      message: 'Image uploaded successfully',
      imageUrl: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// AI-powered upload and analyze
app.post('/api/upload-and-analyze', upload.single('image'), async (req, res) => {
  console.log('[AI] /api/upload-and-analyze hit');
  if (!req.file) {
    console.error('[AI] No file in request');
    return res.status(400).json({ success: false, error: 'No image file provided' });
  }
  const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  console.log('[AI] File saved locally:', req.file.filename);

  // If no API key, return graceful success with no analysis
  if (!process.env.OPENAI_API_KEY || !openai) {
    console.warn('[AI] OPENAI_API_KEY missing - returning fallback response');
    return res.json({
      success: true,
      imageUrl,
      filename: req.file.filename,
      analysis: null,
      ai: { enabled: false, reason: 'missing_api_key' },
      suggestedTemplate: null
    });
  }

  // Attempt analysis but never fail the entire upload
  let analysis = null;
  let analysisError = null;
  try {
    console.log('[AI] Attempting image analysis');
    analysis = await analyzeImage(imageUrl);
  } catch (err) {
    analysisError = err.message;
    console.error('[AI] Analysis failed:', err.message);
  }

  // Template suggestion only if analysis succeeded
  const suggestedTemplate = analysis ? matchTemplate(analysis) : null;

  return res.json({
    success: true,
    imageUrl,
    filename: req.file.filename,
    analysis,
    analysisError,
    suggestedTemplate,
    ai: { enabled: !!openai, analysisSucceeded: !!analysis }
  });
});

// Simple health endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    port: PORT,
    aiConfigured: !!process.env.OPENAI_API_KEY,
    time: new Date().toISOString()
  });
});

// Generate AI-powered ad
app.post('/api/generate-ai-ad', async (req, res) => {
  try {
    const { imageUrl, analysis, templateId, customPrompt } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    if (!process.env.OPENAI_API_KEY || !openai) {
      return res.status(503).json({ 
        error: 'AI service not configured' 
      });
    }

    // If no analysis provided, analyze the image first
    let imageAnalysis = analysis;
    if (!imageAnalysis) {
      console.log('No analysis provided, analyzing image...');
      imageAnalysis = await analyzeImage(imageUrl);
    }

    // Find template or use suggested one
    const template = templateId 
      ? adTemplates.find(t => t.id === parseInt(templateId))
      : matchTemplate(imageAnalysis);

    if (!template) {
      return res.status(400).json({ error: 'Invalid template' });
    }

    // Generate AI content
    console.log('Generating AI content...');
    const aiContent = await generateAdContent(imageAnalysis, template.name, customPrompt);

    // Create ad with AI-generated content
    const ad = {
      id: Date.now(),
      imageUrl: imageUrl,
      template: template,
      headline: aiContent.headline,
      description: aiContent.description,
      cta: aiContent.cta,
      style: template.style,
      metadata: {
        aiGenerated: true,
        analysis: imageAnalysis,
        generatedAt: new Date().toISOString()
      },
      createdAt: new Date().toISOString()
    };

    res.json({
      success: true,
      ad: ad
    });
  } catch (error) {
    console.error('Generate AI ad error:', error);
    res.status(500).json({ 
      error: 'Failed to generate AI ad',
      details: error.message 
    });
  }
});

// Generate multiple AI variations
app.post('/api/generate-ai-variations', async (req, res) => {
  try {
    const { imageUrl, analysis, count = 3 } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    if (!process.env.OPENAI_API_KEY || !openai) {
      return res.status(503).json({ 
        error: 'AI service not configured' 
      });
    }

    // Analyze image if analysis not provided
    let imageAnalysis = analysis;
    if (!imageAnalysis) {
      console.log('Analyzing image for variations...');
      imageAnalysis = await analyzeImage(imageUrl);
    }

    // Generate variations with different templates and content
    const variations = [];
    const templatesToUse = adTemplates.slice(0, Math.min(count, adTemplates.length));

    for (const template of templatesToUse) {
      console.log(`Generating variation for ${template.name}...`);
      const aiContent = await generateAdContent(imageAnalysis, template.name);
      
      variations.push({
        id: `${Date.now()}-${template.id}`,
        imageUrl: imageUrl,
        template: template,
        headline: aiContent.headline,
        description: aiContent.description,
        cta: aiContent.cta,
        style: template.style,
        metadata: {
          aiGenerated: true,
          analysis: imageAnalysis
        },
        createdAt: new Date().toISOString()
      });

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    res.json({
      success: true,
      variations: variations,
      analysis: imageAnalysis
    });
  } catch (error) {
    console.error('Generate AI variations error:', error);
    res.status(500).json({ 
      error: 'Failed to generate AI variations',
      details: error.message 
    });
  }
});

// Get all available templates
app.get('/api/templates', (req, res) => {
  res.json({
    success: true,
    templates: adTemplates
  });
});

// Original endpoints (non-AI) for backward compatibility
app.post('/api/generate-ad', (req, res) => {
  try {
    const { imageUrl, templateId } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    const template = adTemplates.find(t => t.id === parseInt(templateId)) || adTemplates[0];

    const ad = {
      id: Date.now(),
      imageUrl: imageUrl,
      template: template,
      headline: template.name === 'Premium Product Launch' ? 'Introducing Your Next Must-Have' :
                template.name === 'Seasonal Sale' ? 'Summer Sale - Up to 50% Off!' :
                template.name === 'Minimalist Elegance' ? 'Simplicity Meets Style' :
                template.name === 'Bold & Vibrant' ? 'Make Every Moment Count' :
                'Solutions That Drive Results',
      description: template.name === 'Premium Product Launch' ? 'Experience innovation like never before. Limited time offer - get yours today!' :
                   template.name === 'Seasonal Sale' ? "Don't miss out on incredible savings. Shop the season's hottest deals now." :
                   template.name === 'Minimalist Elegance' ? 'Discover timeless design that elevates every moment. Crafted for you.' :
                   template.name === 'Bold & Vibrant' ? 'Stand out from the crowd with our exclusive collection. Your style, your way.' :
                   'Transform your business with our proven expertise and dedicated support.',
      cta: template.name === 'Premium Product Launch' ? 'Shop Now' :
           template.name === 'Seasonal Sale' ? 'View Deals' :
           template.name === 'Minimalist Elegance' ? 'Explore Collection' :
           template.name === 'Bold & Vibrant' ? 'Get Started' :
           'Learn More',
      style: template.style,
      metadata: {
        aiGenerated: false
      },
      createdAt: new Date().toISOString()
    };

    res.json({
      success: true,
      ad: ad
    });
  } catch (error) {
    console.error('Generate ad error:', error);
    res.status(500).json({ error: 'Failed to generate ad' });
  }
});

app.post('/api/generate-variations', (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    const variations = adTemplates.map(template => ({
      id: `${Date.now()}-${template.id}`,
      imageUrl: imageUrl,
      template: template,
      headline: template.name === 'Premium Product Launch' ? 'Introducing Your Next Must-Have' :
                template.name === 'Seasonal Sale' ? 'Summer Sale - Up to 50% Off!' :
                template.name === 'Minimalist Elegance' ? 'Simplicity Meets Style' :
                template.name === 'Bold & Vibrant' ? 'Make Every Moment Count' :
                'Solutions That Drive Results',
      description: 'Static description - enable AI for dynamic content',
      cta: 'Learn More',
      style: template.style,
      metadata: {
        aiGenerated: false
      },
      createdAt: new Date().toISOString()
    }));

    res.json({
      success: true,
      variations: variations
    });
  } catch (error) {
    console.error('Generate variations error:', error);
    res.status(500).json({ error: 'Failed to generate ad variations' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`🤖 AI Status: ${process.env.OPENAI_API_KEY ? '✅ Enabled' : '⚠️  Disabled (Add OPENAI_API_KEY to .env)'}`);
});

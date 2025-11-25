const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 8080;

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
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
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

// Ad templates with different styles and copy
const adTemplates = [
  {
    id: 1,
    name: 'Premium Product Launch',
    headline: 'Introducing Your Next Must-Have',
    description: 'Experience innovation like never before. Limited time offer - get yours today!',
    cta: 'Shop Now',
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
    headline: 'Summer Sale - Up to 50% Off!',
    description: "Don't miss out on incredible savings. Shop the season's hottest deals now.",
    cta: 'View Deals',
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
    headline: 'Simplicity Meets Style',
    description: 'Discover timeless design that elevates every moment. Crafted for you.',
    cta: 'Explore Collection',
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
    headline: 'Make Every Moment Count',
    description: 'Stand out from the crowd with our exclusive collection. Your style, your way.',
    cta: 'Get Started',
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
    headline: 'Solutions That Drive Results',
    description: 'Transform your business with our proven expertise and dedicated support.',
    cta: 'Learn More',
    style: {
      backgroundColor: '#0f172a',
      textColor: '#e2e8f0',
      accentColor: '#3b82f6',
      layout: 'split'
    }
  }
];

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Image-to-Ad API is running!' });
});

// Upload image endpoint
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

// Generate ad with specific template
app.post('/api/generate-ad', (req, res) => {
  try {
    const { imageUrl, templateId } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    // Find template or use first one as default
    const template = adTemplates.find(t => t.id === parseInt(templateId)) || adTemplates[0];

    // Generate ad content
    const ad = {
      id: Date.now(),
      imageUrl: imageUrl,
      template: template,
      headline: template.headline,
      description: template.description,
      cta: template.cta,
      style: template.style,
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

// Get all available templates
app.get('/api/templates', (req, res) => {
  res.json({
    success: true,
    templates: adTemplates
  });
});

// Generate multiple ad variations
app.post('/api/generate-variations', (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required' });
    }

    // Generate ads with all templates
    const variations = adTemplates.map(template => ({
      id: `${Date.now()}-${template.id}`,
      imageUrl: imageUrl,
      template: template,
      headline: template.headline,
      description: template.description,
      cta: template.cta,
      style: template.style,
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
  console.log(`Server is running on http://localhost:${PORT}`);
});

# Quick Start Guide - AI Integration

## Setup in 5 Minutes

### 1. Get OpenAI API Key
```bash
# Visit: https://platform.openai.com/api-keys
# Click "Create new secret key"
# Copy the key (starts with sk-...)
```

### 2. Install AI Dependencies
```bash
cd backend
npm install openai dotenv
```

### 3. Configure Environment
```bash
# Create .env file
cp .env.template .env

# Edit .env and add your key
nano .env
# Add: OPENAI_API_KEY=sk-your-actual-key-here
```

### 4. Switch to AI Server
```bash
# Backup original
mv server.js server-static.js

# Use AI version
mv server-ai.js server.js

# Start server
npm start
```

### 5. Test It!
```bash
# Upload an image through the frontend
# You'll see:
# - ✨ AI Analysis of the image
# - Dynamic headlines based on image content
# - Custom descriptions matching the product
# - Smart template suggestions
```

## What You Get

### Static Version (Original)
- ❌ Same headlines for every image
- ❌ Generic descriptions
- ❌ Manual template selection
- ❌ No image understanding

### AI Version (New)
- ✅ Unique headlines per image
- ✅ Context-aware descriptions
- ✅ Automatic template matching
- ✅ Detects objects, colors, mood
- ✅ Target audience identification

## Example Comparison

**Image: Coffee cup on desk with laptop**

### Static Output:
```
Headline: "Introducing Your Next Must-Have"
Description: "Experience innovation like never before..."
CTA: "Shop Now"
```

### AI Output:
```
Headline: "Fuel Your Productivity"
Description: "The perfect blend for focused work sessions. Premium coffee for professionals."
CTA: "Order Now"
Detected: coffee, laptop, workspace
Mood: professional, energetic
Target: remote workers, entrepreneurs
```

## Cost

- **Per image analysis**: ~$0.01
- **100 images**: ~$1
- **1000 images**: ~$10

## Troubleshooting

### "AI service not configured"
```bash
# Check .env file exists
ls -la backend/.env

# Verify API key is set
cat backend/.env | grep OPENAI_API_KEY

# Restart server
cd backend
npm start
```

### "Invalid API key"
- Make sure key starts with `sk-`
- Check for extra spaces in .env
- Generate new key at platform.openai.com

### "Rate limit exceeded"
- Wait a few minutes
- Upgrade your OpenAI plan
- Add rate limiting to your app

## Switch Back to Static

```bash
cd backend
mv server.js server-ai.js
mv server-static.js server.js
npm start
```

## Next Steps

1. ✅ Test with different images
2. ✅ Customize AI prompts in server-ai.js
3. ✅ Deploy to production with AI enabled
4. ✅ Monitor usage in OpenAI dashboard

---

**Questions?** Check the full AI_INTEGRATION_GUIDE.md

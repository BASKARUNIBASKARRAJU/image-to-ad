# Quick Start: Deploy to AWS in 15 Minutes

This is the fastest way to get your image-to-ad app running on AWS.

## Prerequisites (5 minutes)

```bash
# 1. Install AWS CLI (if not already installed)
# macOS:
brew install awscli

# Windows (use PowerShell as Admin):
msiexec.exe /i https://awscli.amazonaws.com/AWSCLIV2.msi

# Linux:
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# 2. Configure AWS credentials
aws configure
# Enter your AWS Access Key ID (get from AWS Console → IAM → Users → Security credentials)
# Enter your AWS Secret Access Key
# Default region: us-east-1
# Output format: json

# 3. Install Elastic Beanstalk CLI
pip install awsebcli --upgrade --user
```

## Deploy Backend (5 minutes)

```bash
# Navigate to backend
cd backend

# Initialize Elastic Beanstalk
eb init -p node.js-18 image-to-ad-backend --region us-east-1

# When prompted:
# - Select region: us-east-1 (or your preferred)
# - Application name: image-to-ad-backend (press Enter)
# - Setup SSH: yes (recommended)

# Create and deploy
eb create image-to-ad-backend-env --single

# Wait for deployment (3-4 minutes)
# Get your backend URL
eb status
# Look for "CNAME: xxxxx.elasticbeanstalk.com"
```

**Your backend is now live!** 🎉

## Deploy Frontend (5 minutes)

```bash
# Navigate to frontend
cd ../frontend

# Update API URL with your backend URL
echo "VITE_API_URL=http://YOUR-BACKEND-URL.elasticbeanstalk.com" > .env.production
# Replace YOUR-BACKEND-URL with the CNAME from previous step

# Build production version
npm run build

# Install AWS Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
amplify init
# When prompted:
# - Project name: imagetoadadfrontend
# - Environment: production
# - Default editor: Visual Studio Code
# - App type: javascript
# - Framework: react
# - Source directory: src
# - Distribution directory: dist
# - Build command: npm run build
# - Start command: npm run dev
# - Use AWS profile: Yes → default

# Add hosting
amplify add hosting
# Choose: Hosting with Amplify Console
# Choose: Manual deployment

# Publish
amplify publish
# Confirm: Yes
```

**Your frontend is now live!** 🎉

## Test Your App

```bash
# Open frontend in browser
amplify console
# Click on the provided URL

# Or get backend URL
cd ../backend
eb open
```

## Quick Commands Reference

```bash
# Update backend code
cd backend
eb deploy

# Update frontend code
cd frontend
npm run build
amplify publish

# View backend logs
cd backend
eb logs

# View backend status
eb status

# SSH into backend server
eb ssh

# Delete everything (cleanup)
cd backend
eb terminate image-to-ad-backend-env
cd ../frontend
amplify delete
```

## Estimated Costs

- **Free Tier Eligible** (first 12 months)
- After free tier: ~$15-25/month
- Can reduce to ~$5/month by stopping when not in use

## Troubleshooting

### Issue: "ERROR: This directory has not been set up with the EB CLI"
```bash
cd backend
eb init
```

### Issue: "Port 8080 already in use"
```bash
# EB uses port 8080 by default
# Update backend/server.js:
const PORT = process.env.PORT || 8080;
```

### Issue: "CORS errors in browser"
```bash
# Update backend API URL in frontend
cd frontend
echo "VITE_API_URL=http://YOUR-BACKEND-URL.elasticbeanstalk.com" > .env.production
npm run build
amplify publish
```

### Issue: "Images not uploading"
```bash
# The default EB instance has limited storage
# For production, configure S3 for image storage (see main guide)
```

## What's Next?

- ✅ **Add custom domain**: See AWS_DEPLOYMENT_GUIDE.md → Domain Setup
- ✅ **Enable HTTPS**: Configure SSL certificate in Amplify Console
- ✅ **Set up monitoring**: CloudWatch is auto-configured
- ✅ **Configure auto-scaling**: `eb config` → modify min/max instances
- ✅ **Use S3 for images**: See AWS_DEPLOYMENT_GUIDE.md → Storage section

## Cost Optimization

```bash
# Stop backend when not in use
eb scale 0

# Start when needed
eb scale 1

# Or schedule auto-scaling
eb setenv ENABLE_AUTOSCALING=true
```

## Production Checklist

Before going live with real users:

- [ ] Add custom domain
- [ ] Enable HTTPS/SSL
- [ ] Configure S3 for image storage
- [ ] Set up CloudFront for frontend CDN
- [ ] Enable CloudWatch alarms
- [ ] Configure automated backups
- [ ] Set up CI/CD pipeline
- [ ] Add rate limiting
- [ ] Configure auto-scaling
- [ ] Set up staging environment

---

**Need help?** Check the detailed AWS_DEPLOYMENT_GUIDE.md for advanced configurations.

# AWS Deployment Guide - Image-to-Ad Generator

This guide covers multiple deployment options for your image-to-ad project on AWS.

## Table of Contents
1. [Quick Deploy with Elastic Beanstalk](#option-1-elastic-beanstalk-easiest)
2. [Deploy with EC2 (Manual)](#option-2-ec2-instance-manual-setup)
3. [Deploy with ECS/Fargate (Containers)](#option-3-ecs-fargate-containerized)
4. [Deploy Frontend to S3 + CloudFront](#option-4-frontend-on-s3--cloudfront)
5. [Complete Serverless with Lambda](#option-5-serverless-with-lambda--api-gateway)

---

## Option 1: Elastic Beanstalk (Easiest)

### Prerequisites
- AWS Account
- AWS CLI installed: `brew install awscli` (macOS)
- EB CLI installed: `pip install awsebcli`

### Step 1: Configure AWS CLI
```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Default region: us-east-1 (or your preferred region)
# Default output format: json
```

### Step 2: Deploy Backend
```bash
cd backend

# Initialize Elastic Beanstalk
eb init -p node.js-18 image-to-ad-backend --region us-east-1

# Create environment and deploy
eb create image-to-ad-backend-env

# Open in browser
eb open
```

### Step 3: Configure Environment Variables
```bash
eb setenv NODE_ENV=production PORT=8080
```

### Step 4: Deploy Frontend to Amplify
```bash
cd ../frontend

# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
amplify init

# Add hosting
amplify add hosting

# Choose: Amazon CloudFront and S3
# Build and deploy
npm run build
amplify publish
```

### Update Frontend API URL
After backend deployment, update frontend:
```bash
# Get backend URL
cd ../backend
eb status

# Update frontend .env
cd ../frontend
echo "VITE_API_URL=http://your-eb-url.elasticbeanstalk.com" > .env.production

# Rebuild and redeploy
npm run build
amplify publish
```

---

## Option 2: EC2 Instance (Manual Setup)

### Step 1: Launch EC2 Instance
1. Go to AWS Console → EC2
2. Click "Launch Instance"
3. Choose **Ubuntu 22.04 LTS**
4. Instance type: **t2.medium** (or t3.medium)
5. Create/select key pair for SSH
6. Security Group: Allow ports **22** (SSH), **80** (HTTP), **443** (HTTPS), **3000**, **3001**
7. Storage: 20 GB
8. Launch instance

### Step 2: Connect to EC2
```bash
chmod 400 your-key-pair.pem
ssh -i your-key-pair.pem ubuntu@your-ec2-public-ip
```

### Step 3: Setup Server
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Install Git
sudo apt install -y git
```

### Step 4: Deploy Application
```bash
# Clone or upload your project
cd /home/ubuntu
git clone <your-repo-url> image-to-ad
cd image-to-ad

# Setup Backend
cd backend
npm install
pm2 start server.js --name image-to-ad-backend
pm2 save
pm2 startup

# Setup Frontend
cd ../frontend
npm install
npm run build
```

### Step 5: Configure Nginx
```bash
sudo nano /etc/nginx/sites-available/image-to-ad
```

Add this configuration:
```nginx
# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /home/ubuntu/image-to-ad/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/image-to-ad /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 6: Setup SSL with Let's Encrypt
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

---

## Option 3: ECS/Fargate (Containerized)

### Step 1: Create Dockerfiles

**Backend Dockerfile** (already created in deployment files):
```bash
cd backend
# Use the Dockerfile from deployment folder
```

**Frontend Dockerfile** (already created in deployment files):
```bash
cd frontend
# Use the Dockerfile from deployment folder
```

### Step 2: Build and Push to ECR
```bash
# Create ECR repositories
aws ecr create-repository --repository-name image-to-ad-backend
aws ecr create-repository --repository-name image-to-ad-frontend

# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and push backend
cd backend
docker build -t image-to-ad-backend .
docker tag image-to-ad-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/image-to-ad-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/image-to-ad-backend:latest

# Build and push frontend
cd ../frontend
docker build -t image-to-ad-frontend .
docker tag image-to-ad-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/image-to-ad-frontend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/image-to-ad-frontend:latest
```

### Step 3: Create ECS Cluster
```bash
# Create cluster
aws ecs create-cluster --cluster-name image-to-ad-cluster

# Create task definitions using the provided JSON files
aws ecs register-task-definition --cli-input-json file://deployment/ecs-task-definition.json

# Create services
aws ecs create-service --cluster image-to-ad-cluster \
  --service-name backend-service \
  --task-definition image-to-ad-backend:1 \
  --desired-count 1 \
  --launch-type FARGATE
```

### Step 4: Setup Application Load Balancer
1. Go to EC2 → Load Balancers
2. Create Application Load Balancer
3. Add listeners for ports 80/443
4. Create target groups for backend (3001) and frontend (80)
5. Configure health checks
6. Update security groups

---

## Option 4: Frontend on S3 + CloudFront

### Deploy Static Frontend Only
```bash
cd frontend

# Build production version
npm run build

# Create S3 bucket
aws s3 mb s3://image-to-ad-frontend

# Enable static website hosting
aws s3 website s3://image-to-ad-frontend \
  --index-document index.html \
  --error-document index.html

# Upload files
aws s3 sync dist/ s3://image-to-ad-frontend --acl public-read

# Create CloudFront distribution (via Console for SSL/CDN)
```

**Important**: Update frontend build with production API URL:
```bash
echo "VITE_API_URL=https://your-backend-api.com" > .env.production
npm run build
```

---

## Option 5: Serverless with Lambda + API Gateway

### Backend as Lambda Functions
```bash
# Install Serverless Framework
npm install -g serverless

# Use the serverless.yml from deployment folder
cd backend
serverless deploy
```

### Frontend on S3 + CloudFront
Follow Option 4 above for frontend deployment.

---

## Cost Optimization Tips

### Development/Testing
- **Elastic Beanstalk**: ~$25-40/month (t2.small)
- **EC2 t2.micro**: Free tier eligible (first year)
- **S3 + CloudFront**: ~$1-5/month (low traffic)

### Production
- **ECS Fargate**: ~$30-50/month per container
- **EC2 t2.medium**: ~$35/month
- **RDS for database**: ~$15-30/month (if needed)
- **CloudFront**: ~$10-20/month (moderate traffic)

### Auto-scaling Configuration
```bash
# For Elastic Beanstalk
eb scale 1  # Min instances
eb setenv MAX_INSTANCES=5  # Max instances
```

---

## Storage Considerations

### For Production Use:
**Option 1: S3 for Image Storage** (Recommended)
- Install AWS SDK: `npm install aws-sdk`
- Update backend to upload to S3 instead of local storage
- Cost: ~$0.023 per GB/month

**Option 2: EFS for EC2/ECS**
- Create EFS file system
- Mount to EC2 instances
- Shared storage across instances

**Option 3: EBS Volumes**
- Attach additional EBS volume
- Mount to /uploads directory

---

## Monitoring and Logging

### CloudWatch Setup
```bash
# Install CloudWatch agent on EC2
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i amazon-cloudwatch-agent.deb
```

### PM2 Monitoring
```bash
pm2 install pm2-logrotate
pm2 logs image-to-ad-backend
```

---

## Domain and SSL Setup

### Route 53 Configuration
1. Register domain or transfer existing
2. Create hosted zone
3. Add A record pointing to:
   - EC2 Elastic IP
   - Load Balancer DNS
   - CloudFront distribution

### SSL Certificates
```bash
# Request certificate in ACM (AWS Certificate Manager)
aws acm request-certificate \
  --domain-name yourdomain.com \
  --subject-alternative-names www.yourdomain.com api.yourdomain.com \
  --validation-method DNS
```

---

## Backup Strategy

### Automated Backups
```bash
# Backup uploads to S3
aws s3 sync /path/to/uploads s3://your-backup-bucket/uploads

# Create snapshot schedule for EBS volumes
aws dlm create-lifecycle-policy
```

---

## Troubleshooting

### Common Issues

**Port conflicts:**
- Ensure security groups allow required ports
- Check if ports are in use: `sudo netstat -tulpn`

**Memory issues:**
- Upgrade instance type
- Add swap space: `sudo fallocate -l 2G /swapfile`

**File permissions:**
- Backend uploads directory: `chmod 755 uploads`
- Nginx static files: `chown -R www-data:www-data`

---

## Next Steps

1. Choose deployment option based on your needs
2. Set up monitoring and alerts
3. Configure automated backups
4. Implement CI/CD pipeline
5. Add custom domain and SSL
6. Set up staging environment

For detailed implementation of each option, refer to the specific configuration files in the `deployment/` folder.

# AWS Deployment - Configuration Checklist

## AWS Account Setup

### 1. IAM User Setup
- [ ] Create IAM user with programmatic access
- [ ] Attach policies:
  - [ ] AmazonEC2FullAccess
  - [ ] AmazonS3FullAccess
  - [ ] AWSElasticBeanstalkFullAccess
  - [ ] CloudFrontFullAccess
  - [ ] AmazonRoute53FullAccess
- [ ] Download and save access keys securely
- [ ] Configure AWS CLI: `aws configure`

### 2. AWS Regions
Choose your region based on your target audience:
- **US East (N. Virginia)**: `us-east-1` - Most services, best for US
- **EU (Ireland)**: `eu-west-1` - Best for Europe
- **Asia Pacific (Singapore)**: `ap-southeast-1` - Best for Asia

## Deployment Option Selection

### Quick Start (Recommended for beginners)
- [ ] **Elastic Beanstalk + Amplify**
- Pros: Easy setup, auto-scaling, managed infrastructure
- Cons: Less control, moderate cost
- Time: ~15 minutes
- Cost: ~$25-40/month

### Custom EC2 (Recommended for full control)
- [ ] **EC2 + Nginx + PM2**
- Pros: Full control, cost-effective, customizable
- Cons: Manual setup, requires Linux knowledge
- Time: ~30-45 minutes
- Cost: ~$15-30/month

### Containerized (Recommended for scalability)
- [ ] **ECS/Fargate + ECR**
- Pros: Highly scalable, modern, isolated environments
- Cons: Requires Docker knowledge, moderate complexity
- Time: ~45-60 minutes
- Cost: ~$30-50/month

### Static + Serverless (Recommended for low traffic)
- [ ] **S3 + CloudFront + Lambda**
- Pros: Very cheap, highly available, no server management
- Cons: Complex for file uploads, cold starts
- Time: ~30 minutes
- Cost: ~$5-15/month

## Pre-Deployment Configuration

### Backend Configuration
- [ ] Update `server.js` for production:
  ```javascript
  const PORT = process.env.PORT || 8080;
  ```
- [ ] Add error handling and logging
- [ ] Configure CORS for production domains
- [ ] Set up environment variables

### Frontend Configuration
- [ ] Create `.env.production`:
  ```
  VITE_API_URL=https://your-backend-url.com
  ```
- [ ] Update API endpoints
- [ ] Configure build optimization
- [ ] Test production build locally: `npm run build && npm run preview`

### Security Checklist
- [ ] Never commit `.env` files
- [ ] Use environment variables for secrets
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure security groups (firewall)
- [ ] Set up CloudWatch alarms
- [ ] Enable AWS CloudTrail for audit logs
- [ ] Configure backup strategy

## Storage Configuration

### Option 1: Local Storage (Development Only)
- [ ] Default setup - files stored on server
- [ ] Not recommended for production
- [ ] Files lost if server restarts

### Option 2: S3 Storage (Recommended)
- [ ] Create S3 bucket
- [ ] Configure CORS on bucket
- [ ] Update backend to use AWS SDK
- [ ] Set up lifecycle policies for old files
- [ ] Configure CloudFront for CDN

### Option 3: EFS (For EC2/ECS)
- [ ] Create EFS file system
- [ ] Configure mount targets
- [ ] Update EC2/ECS to mount EFS
- [ ] Good for shared storage across instances

## Domain and SSL Setup

### Domain Configuration
- [ ] Register domain (Route 53 or external)
- [ ] Create hosted zone in Route 53
- [ ] Update nameservers
- [ ] Create A/CNAME records

### SSL Certificate
- [ ] Request certificate in ACM (AWS Certificate Manager)
- [ ] Verify domain ownership (DNS or email)
- [ ] Attach certificate to:
  - [ ] Load Balancer
  - [ ] CloudFront distribution
  - [ ] Elastic Beanstalk environment

## Monitoring and Logging

### CloudWatch Setup
- [ ] Enable CloudWatch Logs
- [ ] Set up log groups
- [ ] Create CloudWatch alarms:
  - [ ] High CPU usage (>80%)
  - [ ] High memory usage (>80%)
  - [ ] HTTP 5xx errors
  - [ ] Disk space (>80%)
- [ ] Configure SNS for alerts
- [ ] Set up CloudWatch Dashboard

### Application Monitoring
- [ ] Install CloudWatch agent (EC2)
- [ ] Configure PM2 monitoring (if using PM2)
- [ ] Set up health check endpoints
- [ ] Configure log rotation

## Backup Strategy

### Automated Backups
- [ ] Enable automated EBS snapshots
- [ ] Configure S3 versioning for uploads
- [ ] Set up RDS automated backups (if using database)
- [ ] Create backup schedule with AWS Backup
- [ ] Test restore procedures

### Data Retention
- [ ] Configure S3 lifecycle policies
- [ ] Set log retention periods
- [ ] Archive old data to Glacier
- [ ] Document backup procedures

## Cost Optimization

### Right-Sizing
- [ ] Start with smallest instance type
- [ ] Monitor usage with Cost Explorer
- [ ] Set up billing alarms
- [ ] Use Reserved Instances for predictable workload
- [ ] Configure auto-scaling to scale down when idle

### Free Tier Usage
- [ ] EC2 t2.micro/t3.micro (750 hours/month)
- [ ] S3 (5GB storage)
- [ ] CloudFront (50GB data transfer)
- [ ] Lambda (1M requests/month)

### Cost Monitoring
- [ ] Enable Cost Explorer
- [ ] Set up billing alerts
- [ ] Tag resources for cost allocation
- [ ] Review monthly bills
- [ ] Use AWS Cost Anomaly Detection

## CI/CD Pipeline (Optional but Recommended)

### GitHub Actions Setup
- [ ] Copy workflow file from deployment folder
- [ ] Add GitHub secrets:
  - [ ] `AWS_ACCESS_KEY_ID`
  - [ ] `AWS_SECRET_ACCESS_KEY`
  - [ ] `EC2_SSH_KEY` (if using EC2)
  - [ ] `EC2_HOST` (if using EC2)
- [ ] Test automated deployment
- [ ] Set up staging environment

### Alternative CI/CD
- [ ] AWS CodePipeline + CodeBuild + CodeDeploy
- [ ] GitLab CI/CD
- [ ] Jenkins
- [ ] CircleCI

## Testing Checklist

### Pre-Launch Testing
- [ ] Test image upload functionality
- [ ] Test all ad templates
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Test error handling
- [ ] Load test with multiple concurrent users
- [ ] Test SSL certificate
- [ ] Test custom domain
- [ ] Test backup and restore procedures

### Performance Testing
- [ ] Run Lighthouse audit
- [ ] Test page load times
- [ ] Test API response times
- [ ] Test with slow network
- [ ] Test with large images (5MB)

## Production Launch Checklist

### Final Steps Before Launch
- [ ] Review all security settings
- [ ] Test all functionality in production
- [ ] Set up monitoring dashboards
- [ ] Configure alerts and notifications
- [ ] Document deployment procedures
- [ ] Create runbook for common issues
- [ ] Set up status page (optional)
- [ ] Announce launch!

### Post-Launch
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Collect user feedback
- [ ] Plan for scaling
- [ ] Schedule regular backups
- [ ] Review costs weekly

## Troubleshooting Resources

### AWS Support
- Basic support (free)
- Developer support ($29/month)
- Business support ($100/month)

### Documentation
- AWS Documentation
- Elastic Beanstalk guides
- EC2 user guide
- S3 documentation

### Community
- AWS Forums
- Stack Overflow
- AWS subreddit
- GitHub Issues

## Emergency Contacts

### Keep handy:
- AWS Support phone number
- Your AWS account ID
- Root account email
- IAM user credentials backup
- EC2 key pairs backup
- Database credentials (if applicable)

---

## Deployment Timeline

**Quick Deploy (Elastic Beanstalk)**: 15-20 minutes
**Custom EC2**: 30-45 minutes
**Docker/ECS**: 45-60 minutes
**Full Production Setup**: 2-4 hours

---

## Next Steps After Deployment

1. Monitor application for 24-48 hours
2. Collect user feedback
3. Optimize based on real usage patterns
4. Plan feature updates
5. Schedule regular maintenance windows
6. Review and optimize costs monthly

---

**Remember**: Start small, monitor closely, and scale as needed!

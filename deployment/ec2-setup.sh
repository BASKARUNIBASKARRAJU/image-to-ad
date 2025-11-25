#!/bin/bash

# EC2 Setup Script for Image-to-Ad Application
# Run this on a fresh Ubuntu 22.04 instance

set -e

echo "🚀 Starting Image-to-Ad setup on EC2..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
echo "📦 Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
echo "📦 Installing PM2 process manager..."
sudo npm install -g pm2

# Install Nginx
echo "📦 Installing Nginx..."
sudo apt install -y nginx

# Install Git
echo "📦 Installing Git..."
sudo apt install -y git

# Create application directory
echo "📁 Creating application directory..."
sudo mkdir -p /home/ubuntu/image-to-ad
sudo chown -R ubuntu:ubuntu /home/ubuntu/image-to-ad

# Clone or setup application (you'll need to modify this)
echo "📥 Setting up application..."
cd /home/ubuntu/image-to-ad

# If using git repository
# git clone YOUR_REPO_URL .

# Setup backend
echo "🔧 Setting up backend..."
cd /home/ubuntu/image-to-ad/backend
npm install --production
mkdir -p uploads
chmod 755 uploads

# Start backend with PM2
echo "🚀 Starting backend service..."
pm2 start server.js --name image-to-ad-backend
pm2 save
pm2 startup

# Setup frontend
echo "🔧 Setting up frontend..."
cd /home/ubuntu/image-to-ad/frontend
npm install
npm run build

# Configure Nginx
echo "🔧 Configuring Nginx..."
sudo tee /etc/nginx/sites-available/image-to-ad > /dev/null <<EOF
# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        # Increase upload size
        client_max_body_size 10M;
    }
}

# Frontend
server {
    listen 80 default_server;
    server_name _;
    root /home/ubuntu/image-to-ad/frontend/dist;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 10240;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;

    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# Enable site
sudo ln -sf /etc/nginx/sites-available/image-to-ad /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test and restart Nginx
echo "🔧 Testing Nginx configuration..."
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx

# Setup firewall
echo "🔒 Configuring firewall..."
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
echo "y" | sudo ufw enable

# Setup log rotation
echo "📝 Configuring log rotation..."
sudo tee /etc/logrotate.d/image-to-ad > /dev/null <<EOF
/home/ubuntu/image-to-ad/backend/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 ubuntu ubuntu
    sharedscripts
}
EOF

# Create monitoring script
echo "📊 Creating monitoring script..."
cat > /home/ubuntu/monitor.sh <<'EOF'
#!/bin/bash
# Simple monitoring script

echo "=== System Resources ==="
free -h
echo ""
df -h
echo ""

echo "=== PM2 Status ==="
pm2 status
echo ""

echo "=== Nginx Status ==="
sudo systemctl status nginx --no-pager
echo ""

echo "=== Recent Backend Logs ==="
pm2 logs image-to-ad-backend --lines 20 --nostream
EOF

chmod +x /home/ubuntu/monitor.sh

# Print completion message
echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update Nginx config with your domain name:"
echo "   sudo nano /etc/nginx/sites-available/image-to-ad"
echo ""
echo "2. Setup SSL certificate:"
echo "   sudo apt install certbot python3-certbot-nginx -y"
echo "   sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com"
echo ""
echo "3. View application status:"
echo "   pm2 status"
echo "   sudo systemctl status nginx"
echo ""
echo "4. View logs:"
echo "   pm2 logs image-to-ad-backend"
echo "   sudo tail -f /var/log/nginx/error.log"
echo ""
echo "5. Monitor system:"
echo "   ./monitor.sh"
echo ""
echo "🌐 Your app should be accessible at:"
echo "   http://$(curl -s ifconfig.me)"
echo ""

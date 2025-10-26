# TrustPay Backend Deployment Guide

This guide provides step-by-step instructions for deploying the TrustPay backend in different environments.

## 🚀 Quick Start (Development)

### 1. Prerequisites

- Node.js 18+
- MongoDB (local or cloud)
- Git

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd trustpay-backend

# Install dependencies
npm install

# Setup environment
cp env.example .env
# Edit .env with your configuration
```

### 3. Environment Configuration

#### Required Environment Variables

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/trustpay

# JWT Security
JWT_SECRET=your-super-secret-jwt-key-change-this

# Stellar Network (Testnet for development)
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# Admin Configuration
ADMIN_WALLET_SECRET=your-admin-stellar-secret-key
DISPUTE_RESOLVER_ADDRESS=your-dispute-resolver-stellar-address
```

#### Optional Environment Variables

```env
# IPFS (for file storage)
IPFS_PROJECT_ID=your-infura-project-id
IPFS_PROJECT_SECRET=your-infura-project-secret

# Email Notifications
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Redis (for caching - optional)
REDIS_URL=redis://localhost:6379
```

### 4. Start Development Server

```bash
# Method 1: Direct start
npm run dev

# Method 2: With setup script (recommended for first time)
npm run dev:setup
```

## 🏭 Production Deployment

### Option 1: Traditional Server Deployment

#### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install PM2 for process management
sudo npm install -g pm2
```

#### 2. Application Deployment

```bash
# Clone and setup application
git clone <your-repo-url> /opt/trustpay
cd /opt/trustpay

# Install dependencies
npm ci --only=production

# Build application
npm run build

# Setup environment
cp env.example .env
# Edit .env with production values

# Create logs directory
mkdir -p logs

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 3. PM2 Configuration (ecosystem.config.js)

```javascript
module.exports = {
  apps: [
    {
      name: "trustpay-api",
      script: "dist/server.js",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      error_file: "logs/err.log",
      out_file: "logs/out.log",
      log_file: "logs/combined.log",
      time: true,
    },
  ],
};
```

#### 4. Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Option 2: Docker Deployment

#### 1. Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY dist ./dist
COPY env.example .env

# Create logs directory
RUN mkdir -p logs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

# Start application
CMD ["npm", "start"]
```

#### 2. Docker Compose

```yaml
version: "3.8"

services:
  trustpay-api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/trustpay
    depends_on:
      - mongo
    volumes:
      - ./logs:/app/logs
    restart: unless-stopped

  mongo:
    image: mongo:6.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    restart: unless-stopped

volumes:
  mongo_data:
```

#### 3. Deploy with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f trustpay-api

# Stop services
docker-compose down
```

### Option 3: Cloud Platform Deployment

#### Heroku

```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create your-trustpay-app

# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret
heroku config:set STELLAR_NETWORK=mainnet
# ... other variables

# Deploy
git push heroku main
```

#### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

## 🔧 Configuration Details

### Stellar Network Configuration

#### Testnet (Development)

```env
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
```

#### Mainnet (Production)

```env
STELLAR_NETWORK=mainnet
STELLAR_HORIZON_URL=https://horizon.stellar.org
SOROBAN_RPC_URL=https://soroban-mainnet.stellar.org
```

### Database Configuration

#### Local MongoDB

```env
MONGODB_URI=mongodb://localhost:27017/trustpay
```

#### MongoDB Atlas (Cloud)

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/trustpay?retryWrites=true&w=majority
```

### IPFS Configuration

#### Infura IPFS

```env
IPFS_HOST=ipfs.infura.io
IPFS_PORT=5001
IPFS_PROTOCOL=https
IPFS_PROJECT_ID=your_project_id
IPFS_PROJECT_SECRET=your_project_secret
```

#### Local IPFS Node

```env
IPFS_HOST=localhost
IPFS_PORT=5001
IPFS_PROTOCOL=http
```

## 🔒 Security Considerations

### Production Security Checklist

- [ ] Use strong JWT secret (32+ characters)
- [ ] Enable HTTPS with SSL certificates
- [ ] Configure CORS for your frontend domain only
- [ ] Set up rate limiting
- [ ] Use environment variables for all secrets
- [ ] Enable MongoDB authentication
- [ ] Set up firewall rules
- [ ] Regular security updates
- [ ] Monitor logs for suspicious activity

### SSL Certificate Setup (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 📊 Monitoring and Maintenance

### Health Checks

The API provides health check endpoints:

- `GET /api/health` - Basic health check
- `GET /api/admin/stats` - Detailed system statistics (admin only)

### Log Management

```bash
# View logs with PM2
pm2 logs trustpay-api

# Rotate logs
pm2 install pm2-logrotate

# View system logs
tail -f /var/log/mongodb/mongod.log
tail -f /var/log/nginx/access.log
```

### Backup Strategy

```bash
# MongoDB backup
mongodump --uri="mongodb://localhost:27017/trustpay" --out=/backup/$(date +%Y%m%d)

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backup/$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR
mongodump --uri="$MONGODB_URI" --out=$BACKUP_DIR
tar -czf "$BACKUP_DIR.tar.gz" $BACKUP_DIR
rm -rf $BACKUP_DIR
```

## 🚨 Troubleshooting

### Common Issues

#### MongoDB Connection Failed

```bash
# Check MongoDB status
sudo systemctl status mongod

# Check connection
mongo --eval "db.adminCommand('ismaster')"
```

#### Port Already in Use

```bash
# Find process using port 3000
sudo lsof -i :3000

# Kill process
sudo kill -9 <PID>
```

#### Memory Issues

```bash
# Check memory usage
free -h
pm2 monit

# Restart application
pm2 restart trustpay-api
```

#### SSL Certificate Issues

```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew
```

## 📞 Support

For deployment issues:

1. Check the logs first
2. Verify environment variables
3. Test database connectivity
4. Check network configuration
5. Review security settings

Remember to never commit sensitive information like private keys or secrets to version control!

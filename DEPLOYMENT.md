# Deployment Guide

## Local Development

### Quick Start

1. **Install Dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your PayPal credentials
   ```

3. **Setup Database**
   ```bash
   npx prisma migrate dev
   npm run prisma:seed
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

5. **Access Application**
   - Main: http://localhost:3000
   - Use test credentials from ADMIN.md

## Docker Deployment

### Development with Docker

```bash
docker-compose up -d
```

Services:
- App: http://localhost:3000
- DB: postgresql://senaba_user:senaba_password@localhost:5432/senaba_db
- pgAdmin: http://localhost:5050

### Production Docker Setup

```bash
# 1. Build image
docker build -t senaba:latest .

# 2. Run container
docker run -d \
  --name senaba \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:pass@db:5432/senaba_db" \
  -e PAYPAL_MODE="live" \
  senaba:latest

# 3. Nginx reverse proxy
docker run -d \
  --name nginx \
  -p 80:80 \
  -p 443:443 \
  -v ./nginx.conf:/etc/nginx/nginx.conf \
  nginx
```

## Vercel Deployment

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Deploy
```bash
vercel
```

### Step 3: Configure Environment in Vercel Dashboard

1. Go to Project Settings → Environment Variables
2. Add:
   - `DATABASE_URL`: Your Postgres connection string
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
   - `JWT_SECRET`: Generate with `openssl rand -base64 32`
   - `PAYPAL_MODE`: "sandbox" or "live"
   - `PAYPAL_CLIENT_ID_LIVE`: Your PayPal live credentials
   - `PAYPAL_CLIENT_SECRET_LIVE`: Your PayPal live credentials
   - `PAYPAL_WEBHOOK_ID_LIVE`: Your PayPal webhook ID
   - `NEXT_PUBLIC_SITE_URL`: Your production domain

### Step 4: Database Setup on Vercel

**Option A: Use Vercel Postgres**
```bash
vercel env add DATABASE_URL
# Use Vercel's provided Postgres connection string
```

**Option B: Use External PostgreSQL**
```bash
vercel env add DATABASE_URL
# Enter your external database connection string
```

### Step 5: Run Migrations
```bash
vercel logs --follow
```

In Vercel console, run:
```bash
npx prisma migrate deploy
npx prisma db seed
```

## Render.com Deployment

### Step 1: Create New Service
1. Go to [Render Dashboard](https://dashboard.render.com)
2. New → Web Service
3. Connect GitHub repository

### Step 2: Configure
- **Name**: senaba
- **Runtime**: Node
- **Build Command**: `npm install --legacy-peer-deps && npm run build`
- **Start Command**: `npm start`

### Step 3: Environment Variables

Add these in Render Dashboard:
```
DATABASE_URL=              # PostgreSQL connection string
NEXTAUTH_SECRET=           # Generate with: openssl rand -base64 32
JWT_SECRET=                # Generate with: openssl rand -base64 32
PAYPAL_MODE=live
PAYPAL_CLIENT_ID_LIVE=
PAYPAL_CLIENT_SECRET_LIVE=
PAYPAL_WEBHOOK_ID_LIVE=
NEXT_PUBLIC_SITE_URL=
```

### Step 4: Database

**Option A: Render Postgres**
- Create Database service in Render
- Use connection string in DATABASE_URL

**Option B: External PostgreSQL**
- Connect to your PostgreSQL provider
- Add connection string to DATABASE_URL

### Step 5: Deploy
- Render auto-deploys on push to main
- Check deployment logs for errors

## AWS EC2 Deployment

### Step 1: Launch Instance
```bash
# Ubuntu 22.04 LTS
# t3.medium or larger
# Security Group: Allow 80, 443, 22
```

### Step 2: Install Dependencies
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nodejs npm docker.io docker-compose postgresql
sudo usermod -aG docker ubuntu
```

### Step 3: Clone Repository
```bash
git clone https://github.com/youname/senaba.git
cd senaba
cp .env.example .env.local
# Edit .env.local with production values
```

### Step 4: Set Up Database
```bash
# Option A: Local PostgreSQL
sudo systemctl start postgresql
sudo -u postgres createdb senaba_db
sudo -u postgres psql -c "CREATE USER senaba_user WITH PASSWORD 'strong_password';"

# Option B: AWS RDS
# Create RDS instance and use connection string
```

### Step 5: Build and Deploy
```bash
npm install --legacy-peer-deps
npm run build
npm start
```

### Step 6: SSL Certificate (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot certonly --standalone -d yourdomain.com
```

### Step 7: Nginx Configuration
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

### Step 8: Start Server with PM2
```bash
npm install -g pm2
pm2 start npm --name "senaba" -- start
pm2 startup
pm2 save
```

## Database Migration

### From Development to Production

1. **Backup Development Database**
   ```bash
   # Export current schema
   npx prisma db push --skip-generate
   ```

2. **Update Production Environment**
   ```bash
   # Add new DATABASE_URL to production
   vercel env add DATABASE_URL postgres://...
   ```

3. **Run Migrations**
   ```bash
   npm run prisma:migrate
   npm run prisma:seed
   ```

## Monitoring & Logging

### Sentry Integration
```env
SENTRY_DSN=https://your-sentry-dsn
```

### Application Logs
```bash
# Vercel
vercel logs

# Render
# View in dashboard

# Docker
docker logs senaba-app -f
```

## Performance Optimization

### Image Optimization
- Already using Next.js Image component
- Auto-optimized at build time

### Database Connection
- Using PrismaClient singleton
- Connection pooling with Vercel Postgres

### Caching
- Implement Redis for cache (optional)
- Next.js built-in ISR support

## Security Checklist

- [ ] Set NEXTAUTH_SECRET to random 32+ char string
- [ ] Set JWT_SECRET to random 32+ char string
- [ ] Use HTTPS only in production
- [ ] Configure PayPal live credentials
- [ ] Set secure database password
- [ ] Enable database backups
- [ ] Set up monitoring alerts
- [ ] Configure CORS properly
- [ ] Regular security audits
- [ ] Keep dependencies updated

## Troubleshooting

### Build Failures
```bash
# Clear cache and rebuild
npm cache clean --force
npm install --legacy-peer-deps
npm run build
```

### Database Connection Issues
```bash
# Check connection string
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

### PayPal Errors
- Verify credentials in environment
- Check webhook URL is accessible
- Test in sandbox mode first
- Review PayPal API status

## Support

For deployment issues:
- Check GitHub Issues
- Review server logs
- Contact support@senaba.local

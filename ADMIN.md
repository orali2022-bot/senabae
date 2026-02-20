# Admin Quick Links

## Database

**Adminer**: `http://localhost:5050` (using Docker)
- Email: admin@senaba.local
- Password: admin123

**Local**: `postgresql://senaba_user:senaba_password@localhost:5432/senaba_db`

## Test Accounts

**Admin**
- Email: admin@senaba.local
- Password: admin123

**Test Users** (created by seed)
- Email: user1@senaba.local
- Email: user2@senaba.local
- Email: user3@senaba.local
- Password: password123 (for all)

## PayPal Sandbox

**Testing Credentials**
- Business Account: Creates orders
- Personal Account: Approves payments

Set in .env.local:
```env
PAYPAL_CLIENT_ID_SANDBOX=YOUR_SANDBOX_CLIENT_ID
PAYPAL_CLIENT_SECRET_SANDBOX=YOUR_SANDBOX_SECRET
PAYPAL_WEBHOOK_ID_SANDBOX=YOUR_WEBHOOK_ID
```

## Useful Commands

```bash
# Start development
npm run dev

# Database
npx prisma studio              # GUI for database
npm run prisma:migrate         # Run migrations
npm run prisma:seed            # Reset and seed database

# Docker
docker-compose logs -f app     # View app logs
docker-compose logs -f db      # View database logs
docker-compose down -v         # Stop and remove volumes

# Build & Deploy
npm run build                  # Build for production
npm start                      # Start production server
```

## Environment Variables to Set

### Local Development (.env.local)

```env
DATABASE_URL=postgresql://senaba_user:senaba_password@localhost:5432/senaba_db
NEXT_PUBLIC_SITE_NAME=Senaba
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=dev-secret-key
JWT_SECRET=dev-jwt-secret
PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID_SANDBOX=xxx
PAYPAL_CLIENT_SECRET_SANDBOX=xxx
PAYPAL_WEBHOOK_ID_SANDBOX=xxx
ADMIN_EMAIL=admin@senaba.local
```

### Production (Vercel/Render)

- Update PAYPAL_MODE to "live"
- Add PAYPAL_CLIENT_ID_LIVE
- Add PAYPAL_CLIENT_SECRET_LIVE
- Add PAYPAL_WEBHOOK_ID_LIVE
- Update NEXT_PUBLIC_SITE_URL to production domain
- Use strong NEXTAUTH_SECRET and JWT_SECRET

## API Testing with curl

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Get offers (replace TOKEN with actual token)
curl -X GET http://localhost:3000/api/offers \
  -H "Authorization: Bearer TOKEN"

# Create offer
curl -X POST http://localhost:3000/api/offers \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build a Website",
    "description": "I need a professional website built",
    "category": "Web Development",
    "budget": 1000,
    "location": "New York",
    "deadline": "2024-12-31T23:59:59Z",
    "skills": ["React", "Node.js"]
  }'
```

## Checklist for Production

- [ ] Set strong NEXTAUTH_SECRET
- [ ] Set strong JWT_SECRET
- [ ] Configure PayPal Live credentials
- [ ] Update NEXT_PUBLIC_SITE_URL
- [ ] Set up proper database backup
- [ ] Enable HTTPS
- [ ] Set up monitoring/logging (Sentry)
- [ ] Test PayPal live webhook
- [ ] Review security headers
- [ ] Set up SSL certificate
- [ ] Configure custom domain

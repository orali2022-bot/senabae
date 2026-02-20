# Senaba - Micro-Business Opportunities Platform

A modern, full-stack Next.js application for managing micro-business opportunities with PayPal integration, multilingual support (English/Arabic), and a complete admin panel.

## 🎯 Features

- **User Management**: Registration, authentication, and user profiles
- **Offers Management**: Create, browse, and manage business opportunities
- **PayPal Integration**: Secure payments with PayPal Checkout v2
- **Multilingual Support**: Full Arabic (RTL) and English support
- **Admin Panel**: Dashboard for managing users, offers, and payments
- **User Profiles**: Skills, availability, and notification preferences
- **Order Management**: Track orders and payments
- **Webhook Support**: PayPal webhook integration with signature verification
- **Database**: PostgreSQL with Prisma ORM

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- PostgreSQL 14+
- PayPal Sandbox account (for testing)

### Local Development

#### 1. Install Dependencies

```bash
npm install --legacy-peer-deps
```

#### 2. Environment Setup

```bash
cp .env.example .env.local
```

Edit `.env.local` with your PayPal credentials and database URL.

#### 3. Database Setup

```bash
npx prisma migrate dev
npm run prisma:seed
```

#### 4. Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 🐳 Docker Setup

```bash
cp .env.example .env.local
docker-compose up -d
```

Visit http://localhost:3000

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Offers
- `GET /api/offers` - List offers
- `POST /api/offers` - Create offer
- `GET /api/offers/{id}` - Get offer details
- `PUT /api/offers/{id}` - Update offer
- `DELETE /api/offers/{id}` - Delete offer

### PayPal
- `POST /api/paypal/create-order` - Create payment order
- `POST /api/paypal/capture-order` - Capture payment
- `POST /api/paypal/webhook` - Handle webhooks

### User
- `GET /api/profile` - Get profile
- `PUT /api/profile` - Update profile

### Admin
- `GET /api/admin/dashboard` - Admin dashboard

## 🔐 PayPal Integration

1. Get credentials from [PayPal Developer](https://developer.paypal.com)
2. Update `.env.local` with:
   - `PAYPAL_CLIENT_ID_SANDBOX`
   - `PAYPAL_CLIENT_SECRET_SANDBOX`
   - `PAYPAL_WEBHOOK_ID_SANDBOX`
3. Set webhook URL: `http://your-domain/api/paypal/webhook`

## 🌍 Internationalization

- English: `/en/*`
- Arabic (RTL): `/ar/*`

## 🛠️ Scripts

```bash
npm run dev              # Development
npm run build            # Build
npm start                # Production
npm run prisma:migrate   # Migrations
npm run prisma:seed      # Seed database
npm run lint             # Linting
npm run type-check       # Type checking
```

## 📊 Database

PostgreSQL database with Prisma ORM includes:
- User, Offer, Order, Payment, Admin, WebhookLog models

## 🚀 Deployment

Supports Vercel, Render, and Docker deployment.

## 🔒 Security

- Password hashing (bcryptjs)
- JWT authentication
- PayPal webhook verification
- Input validation (Zod)
- SQL injection protection (Prisma)

## 📝 License

MIT

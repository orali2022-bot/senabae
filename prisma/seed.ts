import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categories = ['Web Development', 'Design', 'Marketing', 'Video Editing', 'Photography'];
const statusList = ['active', 'completed', 'expired'];

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.alert.deleteMany();
  await prisma.notificationLog.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.admin.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.create({
    data: {
      email: process.env.ADMIN_EMAIL || 'admin@senaba.local',
      name: 'Admin User',
      password: adminPassword,
    },
  });
  console.log('✅ Admin created:', admin.email);

  // Create test users
  const users = [];
  for (let i = 1; i <= 3; i++) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const user = await prisma.user.create({
      data: {
        name: `Test User ${i}`,
        email: `user${i}@senaba.local`,
        phone: `+1234567${i}00`,
        password: hashedPassword,
        role: 'USER',
        bio: `I'm a skilled professional with ${i * 5} years of experience`,
        skills: [
          categories[Math.floor(Math.random() * categories.length)],
          categories[Math.floor(Math.random() * categories.length)],
        ],
      },
    });
    users.push(user);
    console.log(`✅ User created: ${user.email}`);
  }

  // Create offers
  for (let i = 1; i <= 10; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + Math.floor(Math.random() * 30) + 1);

    const offer = await prisma.offer.create({
      data: {
        title: `${category} Project ${i}`,
        description: `Detailed description for ${category} project. This is a complete and comprehensive project that requires professional expertise.`,
        category,
        budget: Math.floor(Math.random() * 5000) + 500,
        currency: 'USD',
        location: ['New York', 'Los Angeles', 'London', 'Dubai'][Math.floor(Math.random() * 4)],
        deadline,
        status: statusList[Math.floor(Math.random() * statusList.length)],
        skills: [
          categories[Math.floor(Math.random() * categories.length)],
          categories[Math.floor(Math.random() * categories.length)],
        ],
        userId: user.id,
      },
    });
    console.log(`✅ Offer created: ${offer.title}`);
  }

  // Create sample orders and payments
  for (let i = 0; i < 2; i++) {
    const user = users[i];
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}-${i}`,
        description: 'Premium subscription',
        amount: 29.99,
        currency: 'USD',
        status: i === 0 ? 'completed' : 'pending',
        paymentMethod: 'paypal',
        userId: user.id,
      },
    });

    if (i === 0) {
      const payment = await prisma.payment.create({
        data: {
          transactionId: `TXN-${Date.now()}-${i}`,
          status: 'completed',
          amount: order.amount,
          currency: order.currency,
          paymentMethod: 'paypal',
          userId: user.id,
          orderId: order.id,
        },
      });
      console.log(`✅ Payment created: ${payment.transactionId}`);
    }
  }

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

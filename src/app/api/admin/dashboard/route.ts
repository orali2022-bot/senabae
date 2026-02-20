import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { verifyToken, getAuthFromRequest } from '@/lib/auth/jwt';
import { successResponse, errorResponse, unauthorizedResponse, forbiddenResponse } from '@/lib/responses';

export async function GET(request: NextRequest) {
  try {
    const token = getAuthFromRequest(request);

    if (!token) {
      return unauthorizedResponse();
    }

    const payload = await verifyToken(token);

    if (!payload || !payload.userId || payload.role !== 'ADMIN') {
      return forbiddenResponse();
    }

    // Get dashboard stats
    const [totalUsers, totalOffers, totalOrders, totalPayments, recentOrders] = await Promise.all([
      prisma.user.count(),
      prisma.offer.count(),
      prisma.order.count(),
      prisma.payment.count(),
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          payment: true,
        },
      }),
    ]);

    const totalRevenue = await prisma.payment.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true },
    });

    return successResponse(
      {
        stats: {
          totalUsers,
          totalOffers,
          totalOrders,
          totalPayments,
          totalRevenue: totalRevenue._sum.amount || 0,
        },
        recentOrders,
      },
      'Dashboard stats retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get admin dashboard error:', error);
    return errorResponse('Failed to retrieve dashboard', 500, error);
  }
}

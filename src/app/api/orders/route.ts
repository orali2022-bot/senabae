import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { createOrderSchema } from '@/lib/validators';
import { verifyToken, getAuthFromRequest } from '@/lib/auth/jwt';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/responses';

export async function GET(request: NextRequest) {
  try {
    const token = getAuthFromRequest(request);

    if (!token) {
      return unauthorizedResponse();
    }

    const payload = await verifyToken(token);

    if (!payload || !payload.userId) {
      return unauthorizedResponse();
    }

    const page = parseInt(request.nextUrl.searchParams.get('page') || '1', 10);
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10', 10);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId: payload.userId as string },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          payment: true,
        },
      }),
      prisma.order.count({ where: { userId: payload.userId as string } }),
    ]);

    return successResponse(
      {
        orders,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      'Orders retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get orders error:', error);
    return errorResponse('Failed to retrieve orders', 500, error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = getAuthFromRequest(request);

    if (!token) {
      return unauthorizedResponse();
    }

    const payload = await verifyToken(token);

    if (!payload || !payload.userId) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const parsedData = createOrderSchema.parse(body);

    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}`,
        status: 'pending',
        ...parsedData,
        userId: payload.userId as string,
      },
    });

    return successResponse(order, 'Order created successfully', 201);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Create order error:', error);
    return errorResponse('Failed to create order', 500, error);
  }
}

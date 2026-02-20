import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { createPayPalOrder } from '@/lib/paypal/client';
import { paypalCreateOrderSchema } from '@/lib/validators';
import { verifyToken, getAuthFromRequest } from '@/lib/auth/jwt';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/responses';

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
    const parsedData = paypalCreateOrderSchema.parse(body);

    // Create PayPal order
    const paypalOrderId = await createPayPalOrder(
      parsedData.amount.toString(),
      parsedData.currency || 'USD',
      parsedData.referenceId
    );

    // Create order in database
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${Date.now()}`,
        status: 'pending',
        description: parsedData.referenceId || 'Payment for premium features',
        amount: parsedData.amount,
        currency: parsedData.currency || 'USD',
        paypalOrderId,
        paymentMethod: 'paypal',
        userId: payload.userId as string,
      },
    });

    return successResponse(
      {
        orderId: paypalOrderId,
        dbOrderId: order.id,
      },
      'PayPal order created successfully',
      201
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Create PayPal order error:', error);
    return errorResponse('Failed to create payment order', 500, error);
  }
}

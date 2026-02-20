import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { capturePayPalOrder } from '@/lib/paypal/client';
import { paypalCaptureOrderSchema } from '@/lib/validators';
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
    const parsedData = paypalCaptureOrderSchema.parse(body);

    // Capture PayPal order
    const captureResult = await capturePayPalOrder(parsedData.orderId);

    if (captureResult.status !== 'COMPLETED') {
      return errorResponse('Payment was not completed', 400);
    }

    // Find the order in database
    const order = await prisma.order.findUnique({
      where: { paypalOrderId: parsedData.orderId },
    });

    if (!order) {
      return errorResponse('Order not found', 404);
    }

    if (order.userId !== payload.userId) {
      return errorResponse('Unauthorized', 403);
    }

    // Update order status
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'completed',
        paypalStatus: captureResult.status,
      },
    });

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        transactionId: `PAYPAL-${captureResult.id}`,
        status: 'completed',
        amount: order.amount,
        currency: order.currency,
        paymentMethod: 'paypal',
        paypalTransactionId: captureResult.id,
        paypalStatus: captureResult.status,
        userId: order.userId,
        orderId: order.id,
      },
    });

    return successResponse(
      {
        payment,
        order: await prisma.order.findUnique({
          where: { id: order.id },
        }),
      },
      'Payment completed successfully'
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Capture PayPal order error:', error);
    return errorResponse('Failed to complete payment', 500, error);
  }
}

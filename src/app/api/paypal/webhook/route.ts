import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { verifyWebhookSignature } from '@/lib/paypal/client';
import { successResponse, errorResponse } from '@/lib/responses';

export async function POST(request: NextRequest) {
  try {
    // Get webhook headers
    const transmissionId = request.headers.get('Paypal-Transmission-Id');
    const transmissionTime = request.headers.get('Paypal-Transmission-Time');
    const certUrl = request.headers.get('Paypal-Cert-Url');
    const actualSignature = request.headers.get('Paypal-Auth-Algo');
    const signature = request.headers.get('Paypal-Transmission-Sig');

    if (!transmissionId || !transmissionTime || !certUrl || !signature) {
      return errorResponse('Missing webhook headers', 400);
    }

    const body = await request.text();
    const webhookId = process.env.PAYPAL_WEBHOOK_ID_SANDBOX || process.env.PAYPAL_WEBHOOK_ID_LIVE;

    if (!webhookId) {
      console.error('Webhook ID not configured');
      return errorResponse('Webhook not configured', 500);
    }

    // Verify signature
    const isValid = verifyWebhookSignature(
      webhookId,
      body,
      transmissionId,
      transmissionTime,
      certUrl,
      signature
    );

    if (!isValid) {
      console.error('Invalid webhook signature');
      return errorResponse('Invalid signature', 401);
    }

    // Parse webhook event
    const event = JSON.parse(body);

    // Log webhook event
    await prisma.webhookLog.create({
      data: {
        event: event.event_type,
        provider: 'paypal',
        payload: event,
        status: 'received',
      },
    });

    // Handle different event types
    if (event.event_type === 'CHECKOUT.ORDER.COMPLETED') {
      const orderId = event.resource.id;

      // Update order status
      const order = await prisma.order.findUnique({
        where: { paypalOrderId: orderId },
      });

      if (order) {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            status: 'completed',
            paypalStatus: event.resource.status,
          },
        });

        // Create payment record
        await prisma.payment.create({
          data: {
            transactionId: `PAYPAL-WEBHOOK-${orderId}`,
            status: 'completed',
            amount: order.amount,
            currency: order.currency,
            paymentMethod: 'paypal',
            paypalTransactionId: orderId,
            paypalStatus: event.resource.status,
            userId: order.userId,
            orderId: order.id,
          },
        });
      }
    }

    // Update webhook log status
    const resourceId = event.resource?.id;
    if (resourceId) {
      const webhookLog = await prisma.webhookLog.findFirst({
        where: {
          AND: [
            {
              payload: {
                path: ['id'],
                equals: resourceId,
              },
            },
          ],
        },
      });

      if (webhookLog) {
        await prisma.webhookLog.update({
          where: { id: webhookLog.id },
          data: {
            status: 'processed',
          },
        });
      }
    }

    return successResponse(null, 'Webhook processed successfully');
  } catch (error: any) {
    console.error('Webhook processing error:', error);
    return errorResponse('Failed to process webhook', 500, error);
  }
}

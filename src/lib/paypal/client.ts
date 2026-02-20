import axios from 'axios';
import crypto from 'crypto';

const PAYPAL_API_BASE_SANDBOX = 'https://api.sandbox.paypal.com';
const PAYPAL_API_BASE_LIVE = 'https://api.paypal.com';

interface AccessTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface PayPalOrderResponse {
  id: string;
  status: string;
}

interface PayPalCaptureResponse {
  id: string;
  status: string;
  payer?: {
    email_address?: string;
  };
  purchase_units?: Array<{
    amount: {
      currency_code: string;
      value: string;
    };
  }>;
}

let cachedToken: {
  token: string;
  expiresAt: number;
} | null = null;

async function getAccessToken(): Promise<string> {
  // Check if cached token is still valid
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }

  const mode = process.env.PAYPAL_MODE || 'sandbox';
  const baseUrl = mode === 'sandbox' ? PAYPAL_API_BASE_SANDBOX : PAYPAL_API_BASE_LIVE;

  const clientId =
    mode === 'sandbox'
      ? process.env.PAYPAL_CLIENT_ID_SANDBOX
      : process.env.PAYPAL_CLIENT_ID_LIVE;

  const clientSecret =
    mode === 'sandbox'
      ? process.env.PAYPAL_CLIENT_SECRET_SANDBOX
      : process.env.PAYPAL_CLIENT_SECRET_LIVE;

  if (!clientId || !clientSecret) {
    throw new Error('PayPal credentials not configured');
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  try {
    const response = await axios.post<AccessTokenResponse>(
      `${baseUrl}/v1/oauth2/token`,
      'grant_type=client_credentials',
      {
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    const expiresAt = Date.now() + (response.data.expires_in - 60) * 1000;

    cachedToken = {
      token: response.data.access_token,
      expiresAt,
    };

    return response.data.access_token;
  } catch (error) {
    console.error('Failed to get PayPal access token:', error);
    throw new Error('Failed to authenticate with PayPal');
  }
}

export async function createPayPalOrder(
  amount: string,
  currency: string = 'USD',
  referenceId?: string
): Promise<string> {
  const mode = process.env.PAYPAL_MODE || 'sandbox';
  const baseUrl = mode === 'sandbox' ? PAYPAL_API_BASE_SANDBOX : PAYPAL_API_BASE_LIVE;

  const accessToken = await getAccessToken();

  const payload = {
    intent: 'CAPTURE',
    purchase_units: [
      {
        reference_id: referenceId || `order-${Date.now()}`,
        amount: {
          currency_code: currency,
          value: amount,
        },
      },
    ],
    application_context: {
      brand_name: process.env.NEXT_PUBLIC_SITE_NAME || 'Senaba',
      locale: 'en-US',
      user_action: 'PAY_NOW',
      return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/payments/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/payments/cancel`,
    },
  };

  try {
    const response = await axios.post<PayPalOrderResponse>(
      `${baseUrl}/v2/checkout/orders`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.id;
  } catch (error) {
    console.error('Failed to create PayPal order:', error);
    throw new Error('Failed to create payment order');
  }
}

export async function capturePayPalOrder(orderId: string): Promise<PayPalCaptureResponse> {
  const mode = process.env.PAYPAL_MODE || 'sandbox';
  const baseUrl = mode === 'sandbox' ? PAYPAL_API_BASE_SANDBOX : PAYPAL_API_BASE_LIVE;

  const accessToken = await getAccessToken();

  try {
    const response = await axios.post<PayPalCaptureResponse>(
      `${baseUrl}/v2/checkout/orders/${orderId}/capture`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Failed to capture PayPal order:', error);
    throw new Error('Failed to capture payment');
  }
}

export function verifyWebhookSignature(
  webhookId: string,
  eventBody: string,
  transmissionId: string,
  transmissionTime: string,
  certUrl: string,
  actualSignature: string
): boolean {
  try {
    // Create the expected signature
    const expectedSig = crypto
      .createHmac('sha256', webhookId)
      .update(`${transmissionId}|${transmissionTime}|${certUrl}|${eventBody}`)
      .digest('base64');

    return expectedSig === actualSignature;
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return false;
  }
}

export async function getPayPalOrder(orderId: string): Promise<any> {
  const mode = process.env.PAYPAL_MODE || 'sandbox';
  const baseUrl = mode === 'sandbox' ? PAYPAL_API_BASE_SANDBOX : PAYPAL_API_BASE_LIVE;

  const accessToken = await getAccessToken();

  try {
    const response = await axios.get(
      `${baseUrl}/v2/checkout/orders/${orderId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Failed to get PayPal order:', error);
    throw new Error('Failed to retrieve order');
  }
}

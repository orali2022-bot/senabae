import { z } from 'zod';

// Auth
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// Offers
export const createOfferSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  category: z.string(),
  budget: z.number().positive('Budget must be greater than 0'),
  currency: z.string().default('USD'),
  location: z.string(),
  deadline: z.string().datetime(),
  skills: z.array(z.string()).optional(),
  estimatedHours: z.number().optional(),
});

export const updateOfferSchema = createOfferSchema.partial();

// Orders & Payments
export const createOrderSchema = z.object({
  description: z.string(),
  amount: z.number().positive('Amount must be greater than 0'),
  currency: z.string().default('USD'),
  offerId: z.string().optional(),
});

export const createPaymentSchema = z.object({
  amount: z.number().positive('Amount must be greater than 0'),
  currency: z.string().default('USD'),
  paymentMethod: z.string().default('paypal'),
});

// PayPal
export const paypalCreateOrderSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().optional(),
  referenceId: z.string().optional(),
});

export const paypalCaptureOrderSchema = z.object({
  orderId: z.string(),
});

// User Profile
export const updateProfileSchema = z.object({
  name: z.string().optional(),
  phone: z.string().optional(),
  bio: z.string().optional(),
  skills: z.array(z.string()).optional(),
  availability: z.string().optional(),
  preferences: z.object({
    language: z.enum(['en', 'ar']).optional(),
  }).optional(),
});

// Types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateOfferInput = z.infer<typeof createOfferSchema>;
export type UpdateOfferInput = z.infer<typeof updateOfferSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type PaypalCreateOrderInput = z.infer<typeof paypalCreateOrderSchema>;
export type PaypalCaptureOrderInput = z.infer<typeof paypalCaptureOrderSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { registerSchema } from '@/lib/validators';
import { hashPassword, generateToken } from '@/lib/auth/jwt';
import { successResponse, errorResponse } from '@/lib/responses';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const parsedData = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: parsedData.email },
    });

    if (existingUser) {
      return errorResponse('User already exists', 400);
    }

    // Hash password
    const hashedPassword = await hashPassword(parsedData.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: parsedData.email,
        name: parsedData.name,
        phone: parsedData.phone,
        password: hashedPassword,
        role: 'USER',
      },
    });

    // Generate token
    const token = await generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return successResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        token,
      },
      'User registered successfully',
      201
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Register error:', error);
    return errorResponse('Failed to register user', 500, error);
  }
}

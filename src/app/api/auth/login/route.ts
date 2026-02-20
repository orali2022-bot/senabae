import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { loginSchema } from '@/lib/validators';
import { verifyPassword, generateToken } from '@/lib/auth/jwt';
import { successResponse, errorResponse } from '@/lib/responses';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const parsedData = loginSchema.parse(body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: parsedData.email },
    });

    if (!user) {
      return errorResponse('Invalid email or password', 401);
    }

    // Verify password
    const passwordValid = await verifyPassword(parsedData.password, user.password);

    if (!passwordValid) {
      return errorResponse('Invalid email or password', 401);
    }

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
          role: user.role,
        },
        token,
      },
      'Login successful'
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Login error:', error);
    return errorResponse('Failed to login', 500, error);
  }
}

import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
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

    const user = await prisma.user.findUnique({
      where: { id: payload.userId as string },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        bio: true,
        skills: true,
        availability: true,
        role: true,
        preferences: true,
      },
    });

    if (!user) {
      return unauthorizedResponse();
    }

    return successResponse(user, 'User retrieved successfully');
  } catch (error: any) {
    console.error('Get me error:', error);
    return errorResponse('Failed to get user', 500, error);
  }
}

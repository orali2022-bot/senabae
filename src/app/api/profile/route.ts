import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { updateProfileSchema } from '@/lib/validators';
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
        avatar: true,
        preferences: true,
        createdAt: true,
      },
    });

    if (!user) {
      return unauthorizedResponse();
    }

    return successResponse(user, 'Profile retrieved successfully');
  } catch (error: any) {
    console.error('Get profile error:', error);
    return errorResponse('Failed to retrieve profile', 500, error);
  }
}

export async function PUT(request: NextRequest) {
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
    const parsedData = updateProfileSchema.parse(body);

    const user = await prisma.user.update({
      where: { id: payload.userId as string },
      data: parsedData,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        bio: true,
        skills: true,
        availability: true,
        avatar: true,
        preferences: true,
      },
    });

    return successResponse(user, 'Profile updated successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Update profile error:', error);
    return errorResponse('Failed to update profile', 500, error);
  }
}

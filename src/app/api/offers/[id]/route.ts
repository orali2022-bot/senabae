import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { updateOfferSchema } from '@/lib/validators';
import { verifyToken, getAuthFromRequest } from '@/lib/auth/jwt';
import { successResponse, errorResponse, unauthorizedResponse, notFoundResponse, forbiddenResponse } from '@/lib/responses';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            bio: true,
          },
        },
      },
    });

    if (!offer) {
      return notFoundResponse();
    }

    // Increment view count
    await prisma.offer.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return successResponse(offer, 'Offer retrieved successfully');
  } catch (error: any) {
    console.error('Get offer error:', error);
    return errorResponse('Failed to retrieve offer', 500, error);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = getAuthFromRequest(request);

    if (!token) {
      return unauthorizedResponse();
    }

    const payload = await verifyToken(token);

    if (!payload || !payload.userId) {
      return unauthorizedResponse();
    }

    const offer = await prisma.offer.findUnique({
      where: { id },
    });

    if (!offer) {
      return notFoundResponse();
    }

    if (offer.userId !== payload.userId) {
      return forbiddenResponse();
    }

    const body = await request.json();
    const parsedData = updateOfferSchema.parse(body);

    const updatedOffer = await prisma.offer.update({
      where: { id },
      data: parsedData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return successResponse(updatedOffer, 'Offer updated successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Update offer error:', error);
    return errorResponse('Failed to update offer', 500, error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = getAuthFromRequest(request);

    if (!token) {
      return unauthorizedResponse();
    }

    const payload = await verifyToken(token);

    if (!payload || !payload.userId) {
      return unauthorizedResponse();
    }

    const offer = await prisma.offer.findUnique({
      where: { id },
    });

    if (!offer) {
      return notFoundResponse();
    }

    if (offer.userId !== payload.userId && payload.role !== 'ADMIN') {
      return forbiddenResponse();
    }

    await prisma.offer.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return successResponse(null, 'Offer deleted successfully');
  } catch (error: any) {
    console.error('Delete offer error:', error);
    return errorResponse('Failed to delete offer', 500, error);
  }
}

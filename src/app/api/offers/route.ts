import { NextRequest } from 'next/server';
import prisma from '@/lib/db';
import { createOfferSchema, updateOfferSchema } from '@/lib/validators';
import { verifyToken, getAuthFromRequest } from '@/lib/auth/jwt';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/responses';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const skip = (page - 1) * limit;

    const where: any = {};
    if (category) where.category = category;
    if (status) where.status = status;
    where.deletedAt = null;

    const [offers, total] = await Promise.all([
      prisma.offer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      }),
      prisma.offer.count({ where }),
    ]);

    return successResponse(
      {
        offers,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
      'Offers retrieved successfully'
    );
  } catch (error: any) {
    console.error('Get offers error:', error);
    return errorResponse('Failed to retrieve offers', 500, error);
  }
}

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
    const parsedData = createOfferSchema.parse(body);

    const offer = await prisma.offer.create({
      data: {
        ...parsedData,
        userId: payload.userId as string,
        status: 'active',
      },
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

    return successResponse(offer, 'Offer created successfully', 201);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return errorResponse('Validation error', 400, error.errors[0]);
    }
    console.error('Create offer error:', error);
    return errorResponse('Failed to create offer', 500, error);
  }
}

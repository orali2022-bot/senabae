export function successResponse<T>(data: T, message: string = 'Success', status: number = 200) {
  return new Response(
    JSON.stringify({
      success: true,
      message,
      data,
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}

export function errorResponse(message: string, status: number = 400, error?: any) {
  return new Response(
    JSON.stringify({
      success: false,
      message,
      ...(process.env.NODE_ENV === 'development' && error && { error: error.message }),
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}

export function unauthorizedResponse() {
  return errorResponse('Unauthorized', 401);
}

export function forbiddenResponse() {
  return errorResponse('Forbidden', 403);
}

export function notFoundResponse() {
  return errorResponse('Not found', 404);
}

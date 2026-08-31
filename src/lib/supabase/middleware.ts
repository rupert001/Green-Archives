import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  // Allow all pages for easy UI development and clickable navigation
  return NextResponse.next({
    request,
  });
}

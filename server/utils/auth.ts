import { getFirebaseAuth } from '@/server/utils/firebaseAdmin';
import { UnauthorizedError } from '@/server/utils/errors';
import { getHeader } from 'h3';
import type { H3Event } from 'h3';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name?: string;
  emailVerified: boolean;
}

export async function verifyFirebaseToken(event: H3Event): Promise<AuthenticatedUser> {
  const authorization = getHeader(event, 'authorization');
  
  if (!authorization) {
    throw new UnauthorizedError('Missing authorization header');
  }

  const token = authorization.replace('Bearer ', '');
  if (!token) {
    throw new UnauthorizedError('Invalid authorization format. Expected: Bearer <token>');
  }

  try {
    const decodedToken = await getFirebaseAuth().verifyIdToken(token);
    
    return {
      uid: decodedToken.uid,
      email: decodedToken.email || '',
      name: decodedToken.name,
      emailVerified: decodedToken.email_verified || false,
    };
  } catch (error) {
    console.error('Firebase token verification failed:', error);
    throw new UnauthorizedError('Invalid or expired authentication token');
  }
}

export async function requireAuth(event: H3Event): Promise<AuthenticatedUser> {
  return await verifyFirebaseToken(event);
}

export function withAuth<T>(handler: (event: H3Event, user: AuthenticatedUser) => Promise<T>) {
  return async (event: H3Event): Promise<T> => {
    const user = await requireAuth(event);
    return handler(event, user);
  };
}

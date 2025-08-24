import type { ApiResponse } from '@/types/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public response?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    if (typeof window === 'undefined') {
      return {};
    }

    const { $firebaseAuth } = useNuxtApp();
    const user = $firebaseAuth.currentUser;
    
    if (user) {
      const token = await user.getIdToken();
      return {
        'Authorization': `Bearer ${token}`
      };
    }
    
    return {};
  } catch (error) {
    console.warn('Failed to get Firebase auth token:', error);
    return {};
  }
}

export async function apiCall<T>(
  url: string,
  options: any = {}
): Promise<T> {
  try {
    const authHeaders = await getAuthHeaders();
    
    const response = await $fetch<ApiResponse<T>>(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...options.headers,
      },
    });

    if (!response.success) {
      throw new ApiError(
        response.error || 'API call failed',
        response.statusCode || 500,
        response
      );
    }

    if (response.data === undefined) {
      throw new ApiError('API response missing data field', 500, response);
    }

    return response.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error && typeof error === 'object' && 'data' in error) {
      const errorData = error.data;
      if (errorData && typeof errorData === 'object') {
        const message = 
          ('message' in errorData && typeof errorData.message === 'string') ? errorData.message :
          ('statusMessage' in errorData && typeof errorData.statusMessage === 'string') ? errorData.statusMessage :
          'Network error';
        const statusCode = 
          ('statusCode' in errorData && typeof errorData.statusCode === 'number') ? errorData.statusCode : 500;
        
        throw new ApiError(message, statusCode, errorData);
      }
    }

    throw new ApiError('An unexpected error occurred', 500);
  }
}

export const api = {
  get: <T>(url: string, options?: any) =>
    apiCall<T>(url, { ...options, method: 'GET' }),
  
  post: <T>(url: string, body?: any, options?: any) => {
    return apiCall<T>(url, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }).then(result => {
      return result;
    }).catch(error => {
      console.error(`API POST error from ${url}:`, error);
      throw error;
    });
  },
  
  put: <T>(url: string, body?: any, options?: any) =>
    apiCall<T>(url, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),
  
  delete: <T>(url: string, options?: any) =>
    apiCall<T>(url, { ...options, method: 'DELETE' }),
};

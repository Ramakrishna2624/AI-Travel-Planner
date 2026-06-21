const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface RequestOptions extends RequestInit {
  body?: any;
}

const request = async (endpoint: string, options: RequestOptions = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  });

  // Attach token from localStorage if available
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 401 && endpoint === '/auth/profile') {
        return null;
      }
      const errorMsg = data?.message || response.statusText || 'Something went wrong';
      const error = new Error(errorMsg) as any;
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error: any) {
    if (error.status !== 401) {
      console.error(`API Request Error [${url}]:`, error);
    }
    throw error;
  }
};

export const api = {
  get: (endpoint: string, options?: RequestInit) => 
    request(endpoint, { ...options, method: 'GET' }),
    
  post: (endpoint: string, body: any, options?: RequestInit) => 
    request(endpoint, { ...options, method: 'POST', body }),
    
  put: (endpoint: string, body: any, options?: RequestInit) => 
    request(endpoint, { ...options, method: 'PUT', body }),
    
  delete: (endpoint: string, options?: RequestInit) => 
    request(endpoint, { ...options, method: 'DELETE' }),
};

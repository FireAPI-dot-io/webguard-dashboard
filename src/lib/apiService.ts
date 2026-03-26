const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4010/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiKey {
  id: string;
  fireApiKey: string;
  title: string;
  description: string | null;
  domain: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface CreateApiKeyData {
  userId: string;
  fireApiKey?: string;
  title: string;
  description?: string;
  domain?: string;
  status?: string;
}

export interface UpdateApiKeyData {
  fireApiKey?: string;
  title?: string;
  description?: string;
  domain?: string;
  status?: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Token/API Key methods
  async getAllTokens(userId?: string): Promise<ApiKey[]> {
    const query = userId ? `?userId=${userId}` : '';
    const response = await this.request<ApiKey[]>(`/tokens${query}`);
    return response.data || [];
  }

  async getTokenById(id: string): Promise<ApiKey | null> {
    const response = await this.request<ApiKey>(`/tokens/${id}`);
    return response.data || null;
  }

  async createToken(data: CreateApiKeyData): Promise<ApiKey | null> {
    const response = await this.request<ApiKey>('/tokens', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data || null;
  }

  async updateToken(id: string, data: UpdateApiKeyData): Promise<ApiKey | null> {
    const response = await this.request<ApiKey>(`/tokens/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data || null;
  }

  async deleteToken(id: string): Promise<boolean> {
    const response = await this.request<void>(`/tokens/${id}`, {
      method: 'DELETE',
    });
    return response.success;
  }

  // User methods
  async createUser(email: string, token?: string, session?: string) {
    const response = await this.request('/users', {
      method: 'POST',
      body: JSON.stringify({ email, token, session }),
    });
    return response.data;
  }

  async getUserById(id: string) {
    const response = await this.request(`/users/${id}`);
    return response.data;
  }
}

export const apiService = new ApiService();

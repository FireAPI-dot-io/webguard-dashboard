import type { ApiKey } from '../types';

// Mock API Keys data
export const mockApiKeys: ApiKey[] = [
  {
    id: '1',
    referenceKey: 'ak_live_1234567890abcdef',
    title: 'Production API Key',
    message: 'Main production environment key',
    status: 'Active',
    createdAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    referenceKey: 'ak_test_abcdef1234567890',
    title: 'Testing API Key',
    message: 'Development and testing purposes',
    status: 'Active',
    createdAt: '2024-02-20T14:45:00Z'
  },
  {
    id: '3',
    referenceKey: 'ak_live_fedcba0987654321',
    title: 'Legacy API Key',
    message: 'Deprecated - migrate to new key',
    status: 'Inactive',
    createdAt: '2023-11-05T09:15:00Z'
  }
];



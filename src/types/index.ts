/**
 * WebGuard Platform Types
 */

// API Key (Guard) model
export interface ApiKey {
  id: string;
  referenceKey: string; // The unique identifer used for integration
  title: string;        // Project name
  message: string;      // Custom alert message for the client
  status: 'Active' | 'Inactive'; // Guard state (Active = Blocked, Inactive = Safe)
  createdAt: string;
}

// FireAPI SSO Redirect Parameters
export interface SSOParams {
  username?: string;
  token?: string;
}

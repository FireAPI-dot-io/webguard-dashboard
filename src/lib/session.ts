/**
 * Session Management Library
 * Handles persistence of FireAPI SSO sessions in the browser's local storage.
 */

export interface SessionData {
  user: {
    id: string;
    email: string;
    name?: string;
  };
  token: string; // The FireAPI SSO token
  fireApiData: {   // Cached metadata from the FireAPI platform
    user: any;
    tool: any;
    plan: any;
    subscription: any;
  };
  authenticatedAt: string; // ISO Timestamp of session creation
}

/**
 * sessionManager Utility
 * A centralized way to handle user authentication state in the frontend.
 */
export const sessionManager = {
  /**
   * Persist session data to localStorage
   */
  set: (data: Omit<SessionData, 'authenticatedAt'>): void => {
    if (typeof window === 'undefined') return; // Server-side check
    const session: SessionData = {
      ...data,
      authenticatedAt: new Date().toISOString()
    };
    localStorage.setItem('webguard_session', JSON.stringify(session));
  },

  /**
   * Retrieve the current session from localStorage
   */
  get: (): SessionData | null => {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem('webguard_session');
    try {
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      console.error('Session parse error:', e);
      return null;
    }
  },

  /**
   * Remove all local session data (Logout)
   */
  clear: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('webguard_session');
    localStorage.removeItem('webguard_api_keys'); // Cleanup any related cache
  },

  /**
   * Quick check for authenticated state
   */
  isAuthenticated: (): boolean => {
    return sessionManager.get() !== null;
  },

  /**
   * Get the saved SSO token
   */
  getToken: (): string | null => {
    const session = sessionManager.get();
    return session?.token || null;
  },

  /**
   * Get the local user profile
   */
  getUser: (): SessionData['user'] | null => {
    const session = sessionManager.get();
    return session?.user || null;
  },

  /**
   * Access original metadata from FireAPI (Tool ID, Plan Name, etc)
   */
  getFireApiData: (): SessionData['fireApiData'] | null => {
    const session = sessionManager.get();
    return session?.fireApiData || null;
  }
};

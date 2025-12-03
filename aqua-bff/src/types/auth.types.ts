/**
 * Auth Types
 * Type definitions for authentication and authorization
 */

export interface Session {
  sessionId: string;
  userId: string;
  user: {
    id: string;
    name: string;
    lastName: string;
  };
  role: {
    id: string;
    name: string;
    permissions: string[];
  };
  expiresAt: string;
}

export interface RoleInfo {
  id: string;
  name: string;
  permissions: string[];
  description?: string;
  isDisabled?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  lastName: string;
  role: {
    id: string;
    name: string;
    permissions: string[];
  };
}






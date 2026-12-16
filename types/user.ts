export interface UserPreferences {
  notifications: boolean;
  calendarSync: boolean;
  theme: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  avatarUrl?: string;
  isProSubscriber: boolean;
  preferences: UserPreferences;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

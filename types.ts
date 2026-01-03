export type Role = 'admin' | 'trainer';
export type UserStatus = 'pending' | 'approved' | 'rejected';
export type RoomStatus = 'available' | 'maintenance' | 'occupied';
export type ReservationStatus = 'pending' | 'confirmed' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  passwordHash: string; // Simulated hash
  registeredAt: string;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  status: RoomStatus;
  availableFrom?: string; // Date string YYYY-MM-DD
  features?: string[];
}

export interface Reservation {
  id: string;
  roomId: string;
  roomName: string;
  userId: string;
  userName: string;
  date: string; // ISO Date string YYYY-MM-DD
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
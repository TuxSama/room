import { User, Room, Reservation, Notification, UserStatus, ReservationStatus } from '../types';

// Storage Keys
const USERS_KEY = 'ofppt_users';
const ROOMS_KEY = 'ofppt_rooms';
const RESERVATIONS_KEY = 'ofppt_reservations';
const NOTIFICATIONS_KEY = 'ofppt_notifications';
const CURRENT_USER_KEY = 'ofppt_current_user';

// Mock Data Seeding
const seedData = () => {
  if (!localStorage.getItem(USERS_KEY)) {
    const admin: User = {
      id: 'admin-1',
      name: 'Directeur ISTA',
      email: 'admin@ofppt.ma',
      role: 'admin',
      status: 'approved',
      passwordHash: 'secret_hash', // Simulated Hash::make('secret')
      registeredAt: new Date().toISOString(),
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([admin]));
  }

  if (!localStorage.getItem(ROOMS_KEY)) {
    const rooms: Room[] = [
      { id: '1', name: 'Salle 101 (Informatique)', capacity: 25, status: 'available' },
      { id: '2', name: 'Salle 102 (Reseaux)', capacity: 20, status: 'available' },
      { id: '3', name: 'Amphi A', capacity: 100, status: 'available' },
      { id: '4', name: 'Atelier Gestion', capacity: 30, status: 'maintenance' },
    ];
    localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  }

  if (!localStorage.getItem(RESERVATIONS_KEY)) {
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify([]));
  }
  
  if (!localStorage.getItem(NOTIFICATIONS_KEY)) {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([]));
  }
};

// Initialize DB
seedData();

// Helper to simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const backend = {
  // --- AUTHENTICATION ---
  
  async login(email: string, password: string): Promise<{ user: User | null; error?: string }> {
    await delay(500);
    const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find((u) => u.email === email);

    if (!user) return { user: null, error: 'Utilisateur non trouvé.' };
    
    // Simulate Hash::check
    if (user.passwordHash !== `${password}_hash`) { 
        if (email === 'admin@ofppt.ma' && password !== 'secret') {
            return { user: null, error: 'Identifiants invalides.' };
        } else if (email !== 'admin@ofppt.ma') {
             return { user: null, error: 'Identifiants invalides.' };
        }
    }

    if (user.status === 'pending') return { user: null, error: 'Compte en attente de validation par le Directeur.' };
    if (user.status === 'rejected') return { user: null, error: 'Compte rejeté.' };

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return { user };
  },

  async register(name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> {
    await delay(500);
    const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    
    if (users.find((u) => u.email === email)) {
      return { success: false, error: 'Cet email existe déjà.' };
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      role: 'trainer',
      status: 'pending',
      passwordHash: `${password}_hash`,
      registeredAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return { success: true };
  },

  async logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser(): User | null {
    const u = localStorage.getItem(CURRENT_USER_KEY);
    return u ? JSON.parse(u) : null;
  },

  // --- USER MANAGEMENT (ADMIN) ---

  async getUsers(): Promise<User[]> {
    await delay(300);
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  },

  async updateUserStatus(userId: string, status: UserStatus): Promise<void> {
    await delay(300);
    const users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const updatedUsers = users.map(u => u.id === userId ? { ...u, status } : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
  },

  // --- ROOM MANAGEMENT ---

  async getRooms(): Promise<Room[]> {
    await delay(300);
    return JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
  },

  async saveRoom(room: Room): Promise<void> {
    await delay(300);
    const rooms: Room[] = JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
    const index = rooms.findIndex(r => r.id === room.id);
    if (index >= 0) {
      rooms[index] = room; // Update
    } else {
      rooms.push({ ...room, id: crypto.randomUUID() }); // Create
    }
    localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  },

  async deleteRoom(roomId: string): Promise<void> {
    await delay(300);
    let rooms: Room[] = JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
    rooms = rooms.filter(r => r.id !== roomId);
    localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
  },

  // --- RESERVATIONS ---

  async getReservations(): Promise<Reservation[]> {
    await delay(300);
    return JSON.parse(localStorage.getItem(RESERVATIONS_KEY) || '[]');
  },

  async createReservation(reservation: Omit<Reservation, 'id' | 'createdAt'>): Promise<{ success: boolean; error?: string }> {
    await delay(400);
    const reservations: Reservation[] = JSON.parse(localStorage.getItem(RESERVATIONS_KEY) || '[]');
    
    // Improved Conflict Detection (Time Range Overlap)
    // Overlap condition: (StartA < EndB) and (EndA > StartB)
    const conflict = reservations.find(r => 
      r.roomId === reservation.roomId && 
      r.date === reservation.date &&
      r.status !== 'rejected' &&
      (
        (reservation.startTime < r.endTime && reservation.endTime > r.startTime)
      )
    );

    if (conflict) {
      return { success: false, error: `Créneau indisponible. Conflit avec une réservation de ${conflict.startTime} à ${conflict.endTime}.` };
    }

    const newRes: Reservation = {
      ...reservation,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    reservations.push(newRes);
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations));
    return { success: true };
  },

  async updateReservationStatus(resId: string, status: ReservationStatus): Promise<void> {
    await delay(300);
    const reservations: Reservation[] = JSON.parse(localStorage.getItem(RESERVATIONS_KEY) || '[]');
    const index = reservations.findIndex(r => r.id === resId);
    
    if (index >= 0) {
        const res = reservations[index];
        res.status = status;
        reservations[index] = res;
        localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations));

        // Notify user
        let msg = '';
        let type: 'info' | 'success' | 'warning' | 'error' = 'info';
        
        if (status === 'confirmed') {
            msg = `Votre réservation pour la salle ${res.roomName} le ${res.date} a été approuvée.`;
            type = 'success';
        } else if (status === 'rejected') {
            msg = `Votre réservation pour la salle ${res.roomName} le ${res.date} a été refusée.`;
            type = 'error';
        }

        if (msg) {
            await backend.createNotification(res.userId, msg, type);
        }
    }
  },

  async cancelReservation(resId: string): Promise<void> {
    await delay(300);
    let reservations: Reservation[] = JSON.parse(localStorage.getItem(RESERVATIONS_KEY) || '[]');
    const resToRemove = reservations.find(r => r.id === resId);
    
    if (resToRemove && resToRemove.status === 'confirmed') {
        backend.createNotification(
            'all', 
            `La salle ${resToRemove.roomName} est maintenant disponible le ${resToRemove.date}.`,
            'info'
        );
    }

    reservations = reservations.filter(r => r.id !== resId);
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations));
  },

  // --- NOTIFICATIONS ---
  
  async getNotifications(userId: string): Promise<Notification[]> {
      const all: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
      return all.filter(n => n.userId === userId || n.userId === 'all').sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createNotification(userId: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
      const all: Notification[] = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
      all.push({
          id: crypto.randomUUID(),
          userId,
          message,
          read: false,
          createdAt: new Date().toISOString(),
          type
      });
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(all));
  },

  // --- EXCEL EXPORT (CSV) ---
  
  exportData(type: 'users' | 'rooms' | 'reservations'): string {
      let data: any[] = [];
      let headers: string[] = [];

      if (type === 'users') {
          data = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
          headers = ['ID', 'Name', 'Email', 'Role', 'Status', 'Registered At'];
      } else if (type === 'rooms') {
          data = JSON.parse(localStorage.getItem(ROOMS_KEY) || '[]');
          headers = ['ID', 'Name', 'Capacity', 'Status', 'Available From'];
      } else if (type === 'reservations') {
          data = JSON.parse(localStorage.getItem(RESERVATIONS_KEY) || '[]');
          headers = ['ID', 'Room', 'User', 'Date', 'Start', 'End', 'Status'];
      }

      // Convert objects to CSV rows
      const rows = data.map(row => {
          if (type === 'users') return [row.id, row.name, row.email, row.role, row.status, row.registeredAt];
          if (type === 'rooms') return [row.id, row.name, row.capacity, row.status, row.availableFrom || ''];
          if (type === 'reservations') return [row.id, row.roomName, row.userName, row.date, row.startTime, row.endTime, row.status];
          return [];
      });

      const csvContent = [
          headers.join(','),
          ...rows.map(r => r.map(v => `"${v}"`).join(','))
      ].join('\n');

      return 'data:text/csv;charset=utf-8,' + encodeURI(csvContent);
  }
};
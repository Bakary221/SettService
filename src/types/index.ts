// Types pour Sett Services

export interface Address {
  id?: string;
  label: string;
  lat: number;
  lng: number;
  details: string;
}

export interface Client {
  id: string;
  phone: string;
  name?: string;
  addresses: Address[];
  createdAt: string;
}

export interface OTP {
  id: number;
  phone: string;
  code: string;
  expiresAt: string;
  used: boolean;
}

export interface ServiceOption {
  id: string;
  name: string;
  price: number;
}

export interface Service {
  id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  basePrice: number;
  durationMinutes: number;
  images: string[];
  tags: string[];
  options: ServiceOption[];
}

export type ServiceCategory = 'maison' | 'voiture' | 'professionnel' | 'evenement' | 'autres';

export type BookingStatus = 'pending' | 'accepted' | 'en_route' | 'in_progress' | 'completed' | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type PaymentMethod = 'orangemoney' | 'wave' | 'cash';

export interface Booking {
  id: string;
  clientId: string;
  serviceId: string;
  options: string[];
  address: {
    lat: number;
    lng: number;
    details: string;
  };
  scheduledAt: string;
  status: BookingStatus;
  price: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  agentId: string | null;
  createdAt: string;
  notes: string;
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  vehicle?: string;
  status: 'available' | 'busy' | 'offline';
  currentLocation: {
    lat: number;
    lng: number;
  };
  rating?: number;
  completedJobs?: number;
}

export interface Payment {
  id: string;
  bookingId: string;
  method: PaymentMethod;
  amount: number;
  status: 'pending' | 'success' | 'failed';
  transactionRef: string;
  createdAt: string;
}

export interface Admin {
  id: string;
  email: string;
  passwordHash: string;
  name?: string;
}

// API Response types
export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AuthResponse {
  ok: boolean;
  token: string;
  client: Client;
}

export interface OTPResponse {
  ok: boolean;
  message: string;
  otpId: string;
}

// Form types
export interface BookingFormData {
  serviceId: string;
  options: string[];
  address: {
    lat: number;
    lng: number;
    details: string;
  };
  scheduledDate: string;
  scheduledTime: string;
  notes: string;
  paymentMethod: PaymentMethod;
}

// Stats for admin dashboard
export interface DashboardStats {
  todayBookings: number;
  monthlyRevenue: number;
  completedBookings: number;
  pendingBookings: number;
  averageRating: number;
  activeAgents: number;
}

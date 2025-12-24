import axios from 'axios';
import type {
  Client,
  Service,
  Booking,
  Agent,
  Payment,
  OTPResponse,
  AuthResponse,
  BookingFormData,
  DashboardStats,
  Admin,
} from '@/types';

// API base URL
const API_BASE_URL = 'http://localhost:3001';

// Simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulate random failure (5% chance)
const maybeFailPayment = () => Math.random() < 0.05;

// Generate unique IDs
const generateId = (collection: { id: string }[]) =>
  String(Math.max(...collection.map((item) => parseInt(item.id)), 0) + 1);

// Auth API
export const authApi = {
  sendOtp: async (phone: string): Promise<OTPResponse> => {
    await delay(800);

    // Validate phone format
    const phoneRegex = /^\+2217[05678]\d{7}$/;
    if (!phoneRegex.test(phone)) {
      throw new Error('Numéro invalide — entrez un numéro sénégalais commençant par 77, 76, 75, 70 ou 78.');
    }

    // Generate OTP
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const otpId = generateId(await axios.get(`${API_BASE_URL}/otps`).then(res => res.data));
    const otp = {
      id: otpId,
      phone,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      used: false,
    };

    await axios.post(`${API_BASE_URL}/otps`, otp);

    // Log OTP for testing
    console.log(`📱 OTP pour ${phone}: ${code}`);

    return {
      ok: true,
      message: `Code envoyé sur ${phone.slice(0, 8)}****. Entrez le code à 4 chiffres.`,
      otpId,
    };
  },
  
  verifyOtp: async (phone: string, code: string, otpId: string): Promise<AuthResponse> => {
    await delay(600);

    const otp = await axios.get(`${API_BASE_URL}/otps/${otpId}`).then(res => res.data);

    if (!otp || otp.phone !== phone) {
      throw new Error('Code invalide. Veuillez réessayer.');
    }

    if (otp.used) {
      throw new Error('Ce code a déjà été utilisé. Demandez un nouveau code.');
    }

    if (new Date(otp.expiresAt) < new Date()) {
      throw new Error('Code expiré. Demandez un nouveau code.');
    }

    if (otp.code !== code) {
      throw new Error('Code incorrect. Vérifiez et réessayez.');
    }

    // Mark OTP as used
    await axios.patch(`${API_BASE_URL}/otps/${otpId}`, { used: true });

    // Find or create client
    const clients = await axios.get(`${API_BASE_URL}/clients`).then(res => res.data);
    let client = clients.find((c: Client) => c.phone === phone);
    if (!client) {
      const newClient = {
        id: generateId(clients),
        phone,
        addresses: [],
        createdAt: new Date().toISOString(),
      };
      await axios.post(`${API_BASE_URL}/clients`, newClient);
      client = newClient;
    }

    return {
      ok: true,
      token: `jwt-simule-${client.id}-${Date.now()}`,
      client,
    };
  },
  
  loginAdmin: async (email: string, password: string): Promise<{ ok: boolean; admin: Admin; token: string }> => {
    await delay(500);

    const admins = await axios.get(`${API_BASE_URL}/admins`).then(res => res.data);
    const admin = admins.find((a: Admin) => a.email === email && a.passwordHash === password);

    if (!admin) {
      throw new Error('Email ou mot de passe incorrect.');
    }

    return {
      ok: true,
      admin,
      token: `admin-jwt-${admin.id}-${Date.now()}`,
    };
  },
};

// Services API
export const servicesApi = {
  getAll: async (params?: { category?: string; q?: string }): Promise<Service[]> => {
    await delay(400);

    let services = await axios.get(`${API_BASE_URL}/services`).then(res => res.data);

    if (params?.category && params.category !== 'all') {
      services = services.filter((s: Service) => s.category === params.category);
    }

    if (params?.q) {
      const query = params.q.toLowerCase();
      services = services.filter((s: Service) =>
        s.title.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.category.toLowerCase().includes(query)
      );
    }

    return services;
  },

  getById: async (id: string): Promise<Service | null> => {
    await delay(300);
    try {
      return await axios.get(`${API_BASE_URL}/services/${id}`).then(res => res.data);
    } catch {
      return null;
    }
  },

  create: async (data: Omit<Service, 'id'>): Promise<Service> => {
    await delay(400);
    const services = await axios.get(`${API_BASE_URL}/services`).then(res => res.data);
    const newService: Service = {
      id: generateId(services),
      ...data,
    };
    await axios.post(`${API_BASE_URL}/services`, newService);
    return newService;
  },

  update: async (id: string, data: Partial<Service>): Promise<Service> => {
    await delay(400);
    await axios.patch(`${API_BASE_URL}/services/${id}`, data);
    return await axios.get(`${API_BASE_URL}/services/${id}`).then(res => res.data);
  },

  delete: async (id: string): Promise<void> => {
    await delay(400);
    await axios.delete(`${API_BASE_URL}/services/${id}`);
  },
};

// Bookings API
export const bookingsApi = {
  getByClient: async (clientId: string): Promise<Booking[]> => {
    await delay(400);
    const bookings = await axios.get(`${API_BASE_URL}/bookings?clientId=${clientId}`).then(res => res.data);
    return bookings.sort((a: Booking, b: Booking) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getAll: async (params?: { status?: string; agentId?: string; date?: string }): Promise<Booking[]> => {
    await delay(400);

    let url = `${API_BASE_URL}/bookings`;
    const queryParams: string[] = [];

    if (params?.status) queryParams.push(`status=${params.status}`);
    if (params?.agentId) queryParams.push(`agentId=${params.agentId}`);
    if (params?.date) queryParams.push(`scheduledAt_like=${params.date}`);

    if (queryParams.length > 0) {
      url += `?${queryParams.join('&')}`;
    }

    const result = await axios.get(url).then(res => res.data);

    return result.sort((a: Booking, b: Booking) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getById: async (id: string): Promise<Booking | null> => {
    await delay(300);
    try {
      return await axios.get(`${API_BASE_URL}/bookings/${id}`).then(res => res.data);
    } catch {
      return null;
    }
  },

  create: async (clientId: string, data: BookingFormData, totalPrice: number): Promise<Booking> => {
    await delay(600);

    const scheduledAt = `${data.scheduledDate}T${data.scheduledTime}:00.000Z`;

    const bookings = await axios.get(`${API_BASE_URL}/bookings`).then(res => res.data);
    const newBooking: Booking = {
      id: generateId(bookings),
      clientId,
      serviceId: data.serviceId,
      options: data.options,
      address: data.address,
      scheduledAt,
      status: 'pending',
      price: totalPrice,
      paymentStatus: 'pending',
      paymentMethod: data.paymentMethod,
      agentId: null,
      createdAt: new Date().toISOString(),
      notes: data.notes,
    };

    await axios.post(`${API_BASE_URL}/bookings`, newBooking);
    return newBooking;
  },

  update: async (id: string, data: Partial<Booking>): Promise<Booking> => {
    await delay(400);
    await axios.patch(`${API_BASE_URL}/bookings/${id}`, data);
    return await axios.get(`${API_BASE_URL}/bookings/${id}`).then(res => res.data);
  },

  cancel: async (id: string): Promise<Booking> => {
    await delay(400);
    const booking = await axios.get(`${API_BASE_URL}/bookings/${id}`).then(res => res.data);
    if (!booking) throw new Error('Réservation non trouvée');
    if (!['pending', 'accepted'].includes(booking.status)) {
      throw new Error('Cette réservation ne peut plus être annulée.');
    }
    await axios.patch(`${API_BASE_URL}/bookings/${id}`, { status: 'cancelled' });
    return await axios.get(`${API_BASE_URL}/bookings/${id}`).then(res => res.data);
  },
};

// Payments API
export const paymentsApi = {
  create: async (bookingId: string, method: string, amount: number): Promise<Payment> => {
    await delay(1500); // Simulate payment processing

    // Simulate 5% failure rate
    if (maybeFailPayment()) {
      throw new Error('Paiement échoué. Réessayez ou choisissez "Espèces à la prestation".');
    }

    const payments = await axios.get(`${API_BASE_URL}/payments`).then(res => res.data);
    const payment: Payment = {
      id: generateId(payments),
      bookingId,
      method: method as Payment['method'],
      amount,
      status: 'success',
      transactionRef: `${method.toUpperCase()}-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    await axios.post(`${API_BASE_URL}/payments`, payment);

    // Update booking payment status
    await axios.patch(`${API_BASE_URL}/bookings/${bookingId}`, { paymentStatus: 'paid' });

    return payment;
  },

  getByBooking: async (bookingId: string): Promise<Payment | null> => {
    await delay(300);
    const payments = await axios.get(`${API_BASE_URL}/payments?bookingId=${bookingId}`).then(res => res.data);
    return payments.length > 0 ? payments[0] : null;
  },
};

// Agents API
export const agentsApi = {
  getAll: async (): Promise<Agent[]> => {
    await delay(400);
    return await axios.get(`${API_BASE_URL}/agents`).then(res => res.data);
  },

  getById: async (id: string): Promise<Agent | null> => {
    await delay(300);
    try {
      return await axios.get(`${API_BASE_URL}/agents/${id}`).then(res => res.data);
    } catch {
      return null;
    }
  },

  create: async (data: Omit<Agent, 'id'>): Promise<Agent> => {
    await delay(400);
    const agents = await axios.get(`${API_BASE_URL}/agents`).then(res => res.data);
    const newAgent: Agent = {
      id: generateId(agents),
      ...data,
    };
    await axios.post(`${API_BASE_URL}/agents`, newAgent);
    return newAgent;
  },

  update: async (id: string, data: Partial<Agent>): Promise<Agent> => {
    await delay(400);
    await axios.patch(`${API_BASE_URL}/agents/${id}`, data);
    return await axios.get(`${API_BASE_URL}/agents/${id}`).then(res => res.data);
  },

  delete: async (id: string): Promise<void> => {
    await delay(400);
    await axios.delete(`${API_BASE_URL}/agents/${id}`);
  },

  getAvailable: async (): Promise<Agent[]> => {
    await delay(300);
    const agents = await axios.get(`${API_BASE_URL}/agents`).then(res => res.data);
    return agents.filter((a: Agent) => a.status === 'available');
  },
};

// Clients API
export const clientsApi = {
  getById: async (id: string): Promise<Client | null> => {
    await delay(300);
    try {
      return await axios.get(`${API_BASE_URL}/clients/${id}`).then(res => res.data);
    } catch {
      return null;
    }
  },

  getAll: async (): Promise<Client[]> => {
    await delay(400);
    return await axios.get(`${API_BASE_URL}/clients`).then(res => res.data);
  },

  update: async (id: string, data: Partial<Client>): Promise<Client> => {
    await delay(400);
    await axios.patch(`${API_BASE_URL}/clients/${id}`, data);
    return await axios.get(`${API_BASE_URL}/clients/${id}`).then(res => res.data);
  },

  delete: async (id: string): Promise<void> => {
    await delay(400);
    await axios.delete(`${API_BASE_URL}/clients/${id}`);
  },
};

// Stats API (for admin dashboard)
export const statsApi = {
  getDashboard: async (): Promise<DashboardStats> => {
    await delay(500);

    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7);

    const bookings = await axios.get(`${API_BASE_URL}/bookings`).then(res => res.data);
    const agents = await axios.get(`${API_BASE_URL}/agents`).then(res => res.data);

    const todayBookings = bookings.filter((b: Booking) => b.scheduledAt.startsWith(today)).length;
    const monthlyBookings = bookings.filter((b: Booking) => b.createdAt.startsWith(thisMonth));
    const monthlyRevenue = monthlyBookings
      .filter((b: Booking) => b.paymentStatus === 'paid')
      .reduce((sum: number, b: Booking) => sum + b.price, 0);
    const completedBookings = bookings.filter((b: Booking) => b.status === 'completed').length;
    const pendingBookings = bookings.filter((b: Booking) => b.status === 'pending').length;
    const activeAgents = agents.filter((a: Agent) => a.status !== 'offline').length;
    const averageRating = agents.reduce((sum: number, a: Agent) => sum + (a.rating || 0), 0) / agents.length;

    return {
      todayBookings,
      monthlyRevenue,
      completedBookings,
      pendingBookings,
      averageRating: Math.round(averageRating * 10) / 10,
      activeAgents,
    };
  },
};

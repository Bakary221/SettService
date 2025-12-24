import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
  actionLabel?: string;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;

  // Actions
  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,

      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: Date.now().toString(),
          read: false,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          notifications: [newNotification, ...state.notifications],
          unreadCount: state.unreadCount + 1,
        }));
      },

      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        }));
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        }));
      },

      removeNotification: (id) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          const newUnreadCount = notification?.read
            ? state.unreadCount
            : Math.max(0, state.unreadCount - 1);

          return {
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: newUnreadCount,
          };
        });
      },

      clearAll: () => {
        set({ notifications: [], unreadCount: 0 });
      },
    }),
    {
      name: 'sett-notifications',
      partialize: (state) => ({
        notifications: state.notifications.slice(0, 50), // Keep only last 50 notifications
        unreadCount: state.unreadCount,
      }),
    }
  )
);

// Helper functions for common notifications
export const notificationHelpers = {
  bookingCreated: (bookingId: number, serviceName: string) => ({
    title: 'Réservation confirmée !',
    message: `Votre réservation pour "${serviceName}" a été créée avec succès.`,
    type: 'success' as const,
    actionUrl: `/booking/${bookingId}`,
    actionLabel: 'Voir les détails',
  }),

  bookingAccepted: (bookingId: number, agentName: string) => ({
    title: 'Réservation acceptée',
    message: `${agentName} a accepté votre réservation et arrive bientôt.`,
    type: 'info' as const,
    actionUrl: `/booking/${bookingId}`,
    actionLabel: 'Suivre l\'agent',
  }),

  bookingCompleted: (bookingId: number) => ({
    title: 'Service terminé',
    message: 'Votre service de nettoyage a été terminé avec succès.',
    type: 'success' as const,
    actionUrl: `/booking/${bookingId}`,
    actionLabel: 'Laisser un avis',
  }),

  agentEnRoute: (bookingId: number, agentName: string, eta: string) => ({
    title: 'Agent en route',
    message: `${agentName} est en chemin. Arrivée estimée : ${eta}`,
    type: 'info' as const,
    actionUrl: `/booking/${bookingId}`,
    actionLabel: 'Voir les détails',
  }),

  paymentReminder: (bookingId: number, amount: number) => ({
    title: 'Rappel de paiement',
    message: `N'oubliez pas de régler ${amount.toLocaleString()} F CFA pour votre service.`,
    type: 'warning' as const,
    actionUrl: `/booking/${bookingId}`,
    actionLabel: 'Payer maintenant',
  }),

  promoOffer: (discount: number, service: string) => ({
    title: 'Offre spéciale !',
    message: `-${discount}% sur les services de ${service} cette semaine.`,
    type: 'info' as const,
    actionUrl: '/services',
    actionLabel: 'Voir l\'offre',
  }),
};
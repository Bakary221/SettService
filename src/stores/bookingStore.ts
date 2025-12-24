import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BookingFormData, PaymentMethod } from '@/types';

interface BookingDraft {
  serviceId: number | null;
  serviceName: string;
  basePrice: number;
  options: string[];
  optionsPrices: Record<string, number>;
  address: {
    lat: number | null;
    lng: number | null;
    details: string;
  };
  scheduledDate: string;
  scheduledTime: string;
  notes: string;
  paymentMethod: PaymentMethod;
}

interface BookingState {
  draft: BookingDraft;
  
  // Actions
  setService: (serviceId: number, serviceName: string, basePrice: number) => void;
  toggleOption: (optionId: string, price: number) => void;
  setAddress: (lat: number, lng: number, details: string) => void;
  setSchedule: (date: string, time: string) => void;
  setNotes: (notes: string) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  getTotalPrice: () => number;
  resetDraft: () => void;
  getFormData: () => BookingFormData | null;
}

const initialDraft: BookingDraft = {
  serviceId: null,
  serviceName: '',
  basePrice: 0,
  options: [],
  optionsPrices: {},
  address: {
    lat: null,
    lng: null,
    details: '',
  },
  scheduledDate: '',
  scheduledTime: '',
  notes: '',
  paymentMethod: 'cash',
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      draft: initialDraft,
      
      setService: (serviceId, serviceName, basePrice) => set((state) => ({
        draft: {
          ...state.draft,
          serviceId,
          serviceName,
          basePrice,
          options: [],
          optionsPrices: {},
        },
      })),
      
      toggleOption: (optionId, price) => set((state) => {
        const options = state.draft.options.includes(optionId)
          ? state.draft.options.filter((id) => id !== optionId)
          : [...state.draft.options, optionId];
        
        const optionsPrices = { ...state.draft.optionsPrices };
        if (options.includes(optionId)) {
          optionsPrices[optionId] = price;
        } else {
          delete optionsPrices[optionId];
        }
        
        return {
          draft: {
            ...state.draft,
            options,
            optionsPrices,
          },
        };
      }),
      
      setAddress: (lat, lng, details) => set((state) => ({
        draft: {
          ...state.draft,
          address: { lat, lng, details },
        },
      })),
      
      setSchedule: (date, time) => set((state) => ({
        draft: {
          ...state.draft,
          scheduledDate: date,
          scheduledTime: time,
        },
      })),
      
      setNotes: (notes) => set((state) => ({
        draft: {
          ...state.draft,
          notes,
        },
      })),
      
      setPaymentMethod: (paymentMethod) => set((state) => ({
        draft: {
          ...state.draft,
          paymentMethod,
        },
      })),
      
      getTotalPrice: () => {
        const { basePrice, optionsPrices } = get().draft;
        const optionsTotal = Object.values(optionsPrices).reduce((sum, p) => sum + p, 0);
        return basePrice + optionsTotal;
      },
      
      resetDraft: () => set({ draft: initialDraft }),
      
      getFormData: () => {
        const { draft } = get();
        if (!draft.serviceId || !draft.address.lat || !draft.address.lng || !draft.scheduledDate || !draft.scheduledTime) {
          return null;
        }
        return {
          serviceId: draft.serviceId,
          options: draft.options,
          address: {
            lat: draft.address.lat,
            lng: draft.address.lng,
            details: draft.address.details,
          },
          scheduledDate: draft.scheduledDate,
          scheduledTime: draft.scheduledTime,
          notes: draft.notes,
          paymentMethod: draft.paymentMethod,
        };
      },
    }),
    {
      name: 'sett-booking-draft',
    }
  )
);

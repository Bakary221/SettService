import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import { bookingsApi, servicesApi } from '@/services/api';
import { BookingCard } from '@/components/bookings/BookingCard';
import { CardSkeleton } from '@/components/common/LoadingSpinner';
import { Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, Navigate } from 'react-router-dom';

export default function BookingsPage() {
  const { client, isAuthenticated } = useAuthStore();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['bookings', client?.id],
    queryFn: () => bookingsApi.getByClient(client!.id),
    enabled: !!client && isAuthenticated,
  });

  const { data: services } = useQuery({
    queryKey: ['services'],
    queryFn: () => servicesApi.getAll(),
  });

  if (!isAuthenticated) {
    return <Navigate to="/auth/phone?redirect=/bookings" replace />;
  }
  
  const getService = (serviceId: string) => services?.find(s => s.id === serviceId);
  
  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mes Réservations</h1>
          <p className="text-muted-foreground">Historique et suivi</p>
        </div>
        <Button asChild size="icon">
          <Link to="/services"><Plus className="w-5 h-5" /></Link>
        </Button>
      </div>
      
      <div className="space-y-4">
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : bookings && bookings.length > 0 ? (
          bookings.map((booking) => (
            <BookingCard 
              key={booking.id} 
              booking={booking} 
              service={getService(booking.serviceId)}
            />
          ))
        ) : (
          <div className="text-center py-16">
            <Calendar className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">Aucune réservation</h3>
            <p className="text-muted-foreground mb-4">Commencez par réserver un service</p>
            <Button asChild>
              <Link to="/services">Voir les services</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

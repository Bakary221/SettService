import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, Calendar, User, ChevronRight } from 'lucide-react';
import type { Booking, Service } from '@/types';
import { Link } from 'react-router-dom';

interface BookingCardProps {
  booking: Booking;
  service?: Service;
  showDetails?: boolean;
}

const statusLabels: Record<string, string> = {
  pending: 'En attente',
  accepted: 'Acceptée',
  en_route: 'En route',
  in_progress: 'En cours',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

export function BookingCard({ booking, service, showDetails = false }: BookingCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-SN', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price);
  };
  
  const scheduledDate = parseISO(booking.scheduledAt);
  
  return (
    <Link to={`/booking/${booking.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground truncate group-hover:text-primary transition-colors">
                {service?.title || `Réservation #${booking.id}`}
              </h3>
              <p className="text-sm text-muted-foreground">
                Réf: #{booking.id.toString().padStart(4, '0')}
              </p>
            </div>
            <Badge variant={booking.status}>
              {statusLabels[booking.status]}
            </Badge>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4 text-primary" />
              <span>
                {format(scheduledDate, "EEEE d MMMM", { locale: fr })}
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4 text-primary" />
              <span>{format(scheduledDate, "HH:mm")}</span>
            </div>
            <div className="flex items-start gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <span className="line-clamp-1">{booking.address.details}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-bold text-lg text-primary">{formatPrice(booking.price)}</p>
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-primary">
              <span>Détails</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

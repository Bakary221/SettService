import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { ArrowLeft, MapPin, Calendar, Clock, Phone, User, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { bookingsApi, servicesApi, agentsApi } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';
import type { Booking, Service, Agent } from '@/types';

const statusLabels = {
  pending: 'En attente',
  accepted: 'Acceptée',
  en_route: 'En route',
  in_progress: 'En cours',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

const statusVariants = {
  pending: 'pending' as const,
  accepted: 'accepted' as const,
  en_route: 'en_route' as const,
  in_progress: 'in_progress' as const,
  completed: 'completed' as const,
  cancelled: 'cancelled' as const,
};

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { client } = useAuthStore();

  const { data: booking, isLoading: bookingLoading } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.getById(Number(id)),
    enabled: !!id,
  });

  const { data: service } = useQuery({
    queryKey: ['service', booking?.serviceId],
    queryFn: () => servicesApi.getById(booking!.serviceId),
    enabled: !!booking,
  });

  const { data: agent } = useQuery({
    queryKey: ['agent', booking?.agentId],
    queryFn: () => agentsApi.getById(booking!.agentId!),
    enabled: !!booking?.agentId,
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-SN', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-success" />;
      case 'cancelled':
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Loader2 className="w-5 h-5 text-primary animate-spin" />;
    }
  };

  if (bookingLoading) return <PageLoader />;
  if (!booking) return <div className="p-4 text-center">Réservation non trouvée</div>;

  // Check if user owns this booking
  if (booking.clientId !== client?.id) {
    return <div className="p-4 text-center">Accès non autorisé</div>;
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="flex items-center h-14 px-4 max-w-lg mx-auto">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-foreground ml-3">Réservation #{booking.id}</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Status Card */}
        <Card className="border-2 border-primary/20">
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              {getStatusIcon(booking.status)}
              <Badge variant={statusVariants[booking.status]} className="text-lg px-4 py-2">
                {statusLabels[booking.status]}
              </Badge>
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              {service?.title || `Service #${booking.serviceId}`}
            </h2>
            <p className="text-2xl font-bold text-primary">{formatPrice(booking.price)}</p>
          </CardContent>
        </Card>

        {/* Service Details */}
        <Card>
          <CardHeader>
            <CardTitle>Détails du service</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Date et heure</p>
                <p className="text-muted-foreground">{formatDateTime(booking.scheduledAt)}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Adresse</p>
                <p className="text-muted-foreground">{booking.address.details}</p>
              </div>
            </div>

            {booking.notes && (
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">Instructions spéciales</p>
                  <p className="text-muted-foreground">{booking.notes}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Agent Info */}
        {agent && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Votre agent
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{agent.name}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {agent.phone}
                  </p>
                  {agent.rating && (
                    <p className="text-sm text-muted-foreground">
                      ⭐ {agent.rating} ({agent.completedJobs} services)
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment Info */}
        <Card>
          <CardHeader>
            <CardTitle>Paiement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span>Méthode:</span>
              <span className="font-medium capitalize">{booking.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span>Statut:</span>
              <Badge variant={booking.paymentStatus === 'paid' ? 'paid' : 'secondary'}>
                {booking.paymentStatus === 'paid' ? 'Payé' : 'En attente'}
              </Badge>
            </div>
            <div className="border-t pt-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-primary">{formatPrice(booking.price)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="space-y-3">
          {booking.status === 'pending' && (
            <Button variant="outline" className="w-full text-destructive hover:text-destructive">
              Annuler la réservation
            </Button>
          )}

          <Button variant="outline" className="w-full" onClick={() => navigate('/support')}>
            Contacter le support
          </Button>
        </div>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Historique</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Réservation créée</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(booking.createdAt).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>

              {booking.status !== 'pending' && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-info/10 flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-info animate-spin" />
                  </div>
                  <div>
                    <p className="font-medium">Statut mis à jour</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {statusLabels[booking.status]}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
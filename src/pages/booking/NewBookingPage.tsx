import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { ArrowLeft, MapPin, Calendar, Clock, CreditCard, Loader2, Navigation } from 'lucide-react';
import { useBookingStore } from '@/stores/bookingStore';
import { useAuthStore } from '@/stores/authStore';
import { bookingsApi } from '@/services/api';
import { toast } from 'sonner';
import type { PaymentMethod, BookingFormData } from '@/types';

export default function NewBookingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, client } = useAuthStore();
  const { draft, getTotalPrice, getFormData, setAddress, setSchedule, setNotes, setPaymentMethod } = useBookingStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth/phone?redirect=/booking/new');
      return;
    }
    if (!draft.serviceId) {
      navigate('/services');
      return;
    }
  }, [isAuthenticated, draft.serviceId, navigate]);

  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    if (!navigator.geolocation) {
      toast.error('La géolocalisation n\'est pas supportée par votre navigateur');
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setAddress(latitude, longitude, 'Position actuelle (géolocalisée)');
        toast.success('Position récupérée avec succès');
        setIsGettingLocation(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        let errorMessage = 'Impossible de récupérer votre position';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permission de géolocalisation refusée. Veuillez autoriser l\'accès à votre position.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Position indisponible. Vérifiez votre connexion GPS.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Timeout de géolocalisation. Réessayez.';
            break;
        }
        toast.error(errorMessage);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormData & { clientId: string }) => {
      const { clientId, ...formData } = data;
      const currentTotalPrice = getTotalPrice();
      return bookingsApi.create(clientId, formData, currentTotalPrice);
    },
    onSuccess: (booking) => {
      toast.success('Réservation créée avec succès !');
      navigate(`/booking/${booking.id}`);
    },
    onError: (error) => {
      console.error('Error creating booking:', error);
      toast.error('Erreur lors de la création de la réservation');
    },
  });

  const handleSubmit = () => {
    const formData = getFormData();
    if (!formData) {
      toast.error('Veuillez remplir tous les champs requis');
      return;
    }

    createBookingMutation.mutate({
      ...formData,
      clientId: client!.id,
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-SN', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (!isAuthenticated || !draft.serviceId) {
    return <PageLoader />;
  }

  const totalPrice = getTotalPrice();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="flex items-center h-14 px-4 max-w-lg mx-auto">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-foreground ml-3">Nouvelle réservation</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Progress Steps */}
        <div className="flex items-center justify-center space-x-4">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {step}
            </div>
          ))}
        </div>

        {/* Step 1: Address */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Adresse de service
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                >
                  {isGettingLocation ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Navigation className="w-4 h-4 mr-2" />
                  )}
                  Utiliser ma position actuelle
                </Button>

                <div className="text-center text-sm text-muted-foreground">ou</div>

                <div className="space-y-2">
                  <Label htmlFor="address">Adresse détaillée</Label>
                  <Textarea
                    id="address"
                    placeholder="Entrez l'adresse complète du service..."
                    value={draft.address.details}
                    onChange={(e) => setAddress(draft.address.lat || 0, draft.address.lng || 0, e.target.value)}
                    className="min-h-[80px]"
                  />
                  <p className="text-xs text-muted-foreground">
                    Plus l'adresse est précise, plus l'agent vous trouvera facilement
                  </p>
                </div>
              </div>

              <Button
                onClick={() => setCurrentStep(2)}
                disabled={!draft.address.details.trim()}
                className="w-full"
              >
                Continuer
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Schedule */}
        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Date et heure
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={draft.scheduledDate}
                    onChange={(e) => setSchedule(e.target.value, draft.scheduledTime)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Heure</Label>
                  <Input
                    id="time"
                    type="time"
                    value={draft.scheduledTime}
                    onChange={(e) => setSchedule(draft.scheduledDate, e.target.value)}
                  />
                </div>
              </div>

              <div className="p-3 bg-info/10 rounded-lg border border-info/20">
                <p className="text-sm text-info-foreground">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Disponible 7j/7 de 7h à 19h. Réservation possible jusqu'à 2h avant le service.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Instructions spéciales (optionnel)</Label>
                <Textarea
                  id="notes"
                  placeholder="Précisions sur l'accès, code porte, étage, préférences particulières..."
                  value={draft.notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[80px]"
                />
                <p className="text-xs text-muted-foreground">
                  Ces informations aideront l'agent à mieux vous servir
                </p>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setCurrentStep(1)} className="flex-1">
                  Retour
                </Button>
                <Button
                  onClick={() => setCurrentStep(3)}
                  disabled={!draft.scheduledDate || !draft.scheduledTime}
                  className="flex-1"
                >
                  Continuer
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Payment */}
        {currentStep === 3 && (
          <div className="space-y-6">
            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Récapitulatif</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Service:</span>
                  <span className="font-medium">{draft.serviceName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Adresse:</span>
                  <span className="font-medium text-right max-w-32">{draft.address.details}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span className="font-medium">
                    {new Date(`${draft.scheduledDate}T${draft.scheduledTime}`).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-primary">{formatPrice(totalPrice)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Mode de paiement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={draft.paymentMethod}
                  onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cash" id="cash" />
                    <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer">
                      💵 Espèces à la prestation
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 opacity-50">
                    <RadioGroupItem value="wave" id="wave" disabled />
                    <Label htmlFor="wave" className="flex items-center gap-2 cursor-not-allowed text-muted-foreground">
                      <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center opacity-50">
                        <span className="text-white text-xs font-bold">W</span>
                      </div>
                      Wave (bientôt disponible)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 opacity-50">
                    <RadioGroupItem value="orangemoney" id="orangemoney" disabled />
                    <Label htmlFor="orangemoney" className="flex items-center gap-2 cursor-not-allowed text-muted-foreground">
                      <div className="w-8 h-8 bg-orange-600 rounded flex items-center justify-center opacity-50">
                        <span className="text-white text-xs font-bold">OM</span>
                      </div>
                      Orange Money (bientôt disponible)
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Terms */}
            <Card className="border-warning/20 bg-warning/5">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Checkbox id="terms" className="mt-0.5" />
                  <Label htmlFor="terms" className="text-sm leading-relaxed">
                    J'accepte les conditions générales de service. Le paiement sera demandé à l'arrivée de l'agent.
                    Annulation gratuite jusqu'à 2h avant le service.
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Promo Banner */}
            <Card className="border-success/20 bg-success/5">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="text-lg">🎉</span>
                  <span className="font-bold text-success">Offre de lancement</span>
                </div>
                <p className="text-sm text-success-foreground">
                  -10% sur votre première réservation !
                </p>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setCurrentStep(2)} className="flex-1">
                Retour
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createBookingMutation.isPending}
                className="flex-1"
              >
                {createBookingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                Confirmer la réservation
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
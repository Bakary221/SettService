import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { servicesApi } from '@/services/api';
import { useBookingStore } from '@/stores/bookingStore';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { PageLoader } from '@/components/common/LoadingSpinner';
import { ArrowLeft, Clock, CheckCircle2, Plus, Sparkle } from 'lucide-react';
import { Home, Car, Building2, PartyPopper } from 'lucide-react';

const categoryIcons = {
  maison: Home,
  voiture: Car,
  professionnel: Building2,
  evenement: PartyPopper,
  autres: Sparkle,
};

const categoryColors = {
  maison: 'bg-gradient-to-br from-primary/20 to-primary/5',
  voiture: 'bg-gradient-to-br from-info/20 to-info/5',
  professionnel: 'bg-gradient-to-br from-warning/20 to-warning/5',
  evenement: 'bg-gradient-to-br from-success/20 to-success/5',
  autres: 'bg-gradient-to-br from-purple-100 to-purple-50',
};

export default function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { setService, toggleOption, draft, getTotalPrice } = useBookingStore();
  
  const { data: service, isLoading } = useQuery({
    queryKey: ['service', id],
    queryFn: () => servicesApi.getById(Number(id)),
    enabled: !!id,
  });
  
  // Initialize service in booking store
  useState(() => {
    if (service) {
      setService(service.id, service.title, service.basePrice);
    }
  });
  
  if (isLoading) return <PageLoader />;
  if (!service) return <div className="p-4 text-center">Service non trouvé</div>;
  
  const Icon = categoryIcons[service.category] || Home;
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-SN', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price);
  };
  
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} minutes`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h${mins}` : `${hours} heure${hours > 1 ? 's' : ''}`;
  };
  
  const handleStartBooking = () => {
    setService(service.id, service.title, service.basePrice);
    if (!isAuthenticated) {
      navigate('/auth/phone?redirect=/booking/new');
    } else {
      navigate('/booking/new');
    }
  };
  
  const handleOptionToggle = (optionId: string, price: number) => {
    if (draft.serviceId !== service.id) {
      setService(service.id, service.title, service.basePrice);
    }
    toggleOption(optionId, price);
  };
  
  const isServiceSelected = draft.serviceId === service.id;
  const totalPrice = isServiceSelected ? getTotalPrice() : service.basePrice;
  
  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header with back button */}
      <div className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="flex items-center h-14 px-4 max-w-lg mx-auto">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-foreground ml-3 truncate">{service.title}</h1>
        </div>
      </div>
      
      <div className="max-w-lg mx-auto">
        {/* Hero */}
        <div className={`h-48 flex items-center justify-center ${categoryColors[service.category]} relative overflow-hidden`}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent" />
          <Icon className="w-24 h-24 relative z-10" strokeWidth={1} />
        </div>
        
        {/* Content */}
        <div className="px-4 py-6 space-y-6">
          {/* Title & Price */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl font-bold text-foreground">{service.title}</h1>
            </div>
            
            <div className="flex items-center gap-4 mt-2 text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm">{formatDuration(service.durationMinutes)}</span>
              </div>
              {service.tags.map((tag) => (
                <Badge key={tag} variant={tag === 'populaire' ? 'popular' : 'secondary'}>
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          
          {/* Description */}
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-foreground mb-2">Description</h2>
              <p className="text-muted-foreground">{service.description}</p>
            </CardContent>
          </Card>
          
          {/* Inclus */}
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-foreground mb-3">Ce qui est inclus</h2>
              <ul className="space-y-2">
                {service.description.split(', ').slice(0, 4).map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          
          {/* Options */}
          {service.options && service.options.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h2 className="font-semibold text-foreground mb-3">Options supplémentaires</h2>
                <div className="space-y-3">
                  {service.options.map((option) => {
                    const isSelected = isServiceSelected && draft.options.includes(option.id);
                    return (
                      <label
                        key={option.id}
                        className="flex items-center justify-between p-3 rounded-xl border-2 border-border hover:border-primary/30 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handleOptionToggle(option.id, option.price)}
                          />
                          <span className="font-medium text-foreground">{option.name}</span>
                        </div>
                        <span className="text-primary font-semibold">
                          <Plus className="w-3 h-3 inline mr-1" />
                          {formatPrice(option.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Price Summary */}
          <Card className="bg-secondary/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Prix estimé</p>
                  <p className="text-2xl font-bold text-primary">{formatPrice(totalPrice)}</p>
                </div>
                <p className="text-xs text-muted-foreground text-right max-w-32">
                  Prix final confirmé après inspection
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Fixed CTA */}
      <div className="fixed bottom-16 left-0 right-0 p-4 glass border-t border-border/50">
        <div className="max-w-lg mx-auto">
          <Button variant="cta" onClick={handleStartBooking}>
            Réserver ce service — {formatPrice(totalPrice)}
          </Button>
        </div>
      </div>
    </div>
  );
}

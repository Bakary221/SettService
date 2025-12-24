import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, ArrowRight, Sparkle } from 'lucide-react';
import type { Service } from '@/types';
import { Home, Car, Building2, PartyPopper } from 'lucide-react';

interface ServiceCardProps {
  service: Service;
}

const categoryIcons = {
  maison: Home,
  voiture: Car,
  professionnel: Building2,
  evenement: PartyPopper,
  autres: Sparkle,
};

const categoryColors = {
  maison: 'bg-primary/10 text-primary',
  voiture: 'bg-info/10 text-info',
  professionnel: 'bg-warning/10 text-warning',
  evenement: 'bg-success/10 text-success',
  autres: 'bg-purple-100 text-purple-600',
};

const categoryGradients = {
  maison: 'from-primary/20 to-primary/5',
  voiture: 'from-info/20 to-info/5',
  professionnel: 'from-warning/20 to-warning/5',
  evenement: 'from-success/20 to-success/5',
  autres: 'from-purple-100 to-purple-50',
};

export function ServiceCard({ service }: ServiceCardProps) {
  const Icon = categoryIcons[service.category] || Home;
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-SN', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price);
  };
  
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h${mins}` : `${hours}h`;
  };
  
  return (
    <Link to={`/service/${service.id}`}>
      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-2 hover:border-primary/30">
        {/* Header with category icon */}
        <div className={`h-28 flex items-center justify-center bg-gradient-to-br ${categoryGradients[service.category]} relative overflow-hidden`}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent" />
          <Icon className="w-14 h-14 relative z-10 transition-transform group-hover:scale-110" strokeWidth={1.5} />
        </div>
        
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors leading-tight">
              {service.title}
            </h3>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
            {service.description}
          </p>
          
          {/* Tags */}
          {service.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {service.tags.slice(0, 2).map((tag) => (
                <Badge
                  key={tag}
                  variant={tag === 'populaire' || tag === 'recommandé' ? 'popular' : tag === 'premium' ? 'premium' : 'secondary'}
                  className="text-xs px-2 py-0.5"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          
          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">À partir de</p>
              <p className="font-bold text-xl text-primary">
                {formatPrice(service.basePrice)}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground bg-secondary/50 px-2.5 py-1.5 rounded-lg">
              <Clock className="w-4 h-4" />
              <span className="font-medium">{formatDuration(service.durationMinutes)}</span>
            </div>
          </div>
          
          {/* Hover indicator */}
          <div className="flex items-center justify-center gap-1.5 mt-3 text-sm font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
            <span>Voir les détails</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

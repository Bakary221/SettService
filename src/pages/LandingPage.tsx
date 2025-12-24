import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PromotionCarousel } from '@/components/ui/promotion-carousel';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Star,
  Clock,
  Shield,
  Home,
  Car,
  Building2,
  PartyPopper,
  Sparkle,
  Phone
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import dbData from '../../db.json';

const features = [
  {
    icon: CheckCircle2,
    title: 'Service de qualité',
    description: 'Professionnels formés et équipés',
  },
  {
    icon: Clock,
    title: 'Disponible 7j/7',
    description: 'Réservation rapide par téléphone ou WhatsApp',
  },
  {
    icon: Shield,
    title: 'Paiement flexible',
    description: 'Orange Money, Wave ou espèces',
  },
];

const services = [
  { id: 'maison', icon: Home, label: 'Maison', color: 'bg-primary/10 text-primary', gradient: 'from-primary/20 to-primary/5' },
  { id: 'voiture', icon: Car, label: 'Voiture', color: 'bg-info/10 text-info', gradient: 'from-info/20 to-info/5' },
  { id: 'professionnel', icon: Building2, label: 'Bureaux', color: 'bg-warning/10 text-warning', gradient: 'from-warning/20 to-warning/5' },
  { id: 'evenement', icon: PartyPopper, label: 'Événements', color: 'bg-success/10 text-success', gradient: 'from-success/20 to-success/5' },
  { id: 'autres', icon: Sparkle, label: 'Autres', color: 'bg-purple-100 text-purple-600', gradient: 'from-purple-100 to-purple-50' },
];

const testimonials = [
  {
    name: 'Mariama D.',
    rating: 5,
    text: 'Excellent service ! Ma maison n\'a jamais été aussi propre.',
  },
  {
    name: 'Ousmane B.',
    rating: 5,
    text: 'Rapide et professionnel. Je recommande vivement.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuthStore();

  const promotions = dbData.promotions.filter(p => p.active);
  
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative px-4 pt-8 pb-12 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
        
        <div className="relative max-w-lg mx-auto text-center">
          <Badge variant="popular" className="mb-4 gap-1">
            <Sparkles className="w-3 h-3" />
            Service #1 au Sénégal
          </Badge>
          
          <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4 leading-tight">
            Votre maison ou voiture,{' '}
            <span className="text-gradient">impeccable</span>
          </h1>
          
          <p className="text-muted-foreground text-lg mb-6 max-w-md mx-auto">
            Service de nettoyage professionnel à Dakar, Thiès, Mbour et Rufisque.
            Réservation rapide, paiement flexible.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="xl" className="gap-2">
              <Link to="/services">
                Réserver maintenant
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            {!isAuthenticated && (
              <Button asChild variant="outline" size="xl">
                <Link to="/auth/phone">Se connecter</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Promotions Carousel */}
      {promotions && promotions.length > 0 && (
        <section className="px-4 py-6">
          <PromotionCarousel promotions={promotions} />
        </section>
      )}

      {/* Quick Categories */}
      <section className="px-4 pb-8">
        <div className="max-w-lg mx-auto">
          <h2 className="text-lg font-bold text-foreground mb-4 text-center">
            Nos Services
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {services.map((service) => (
              <Link
                key={service.id}
                to={`/services?category=${service.id}`}
                className="flex flex-col items-center gap-2 group"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.gradient} flex items-center justify-center transition-all group-hover:scale-110 group-hover:shadow-lg border border-border/50`}>
                  <service.icon className="w-8 h-8 text-current" strokeWidth={1.5} />
                </div>
                <span className="text-xs font-medium text-foreground text-center leading-tight">{service.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      
      {/* Features */}
      <section className="px-4 py-8 bg-secondary/50">
        <div className="max-w-lg mx-auto">
          <h2 className="text-xl font-bold text-foreground text-center mb-6">
            Pourquoi choisir Sett ?
          </h2>
          
          <div className="space-y-3">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-sm">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* Testimonials */}
      <section className="px-4 py-8">
        <div className="max-w-lg mx-auto">
          <h2 className="text-xl font-bold text-foreground text-center mb-6">
            Ce que disent nos clients
          </h2>
          
          <div className="space-y-3">
            {testimonials.map((testimonial, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-warning text-warning" />
                    ))}
                  </div>
                  <p className="text-foreground mb-2">"{testimonial.text}"</p>
                  <p className="text-sm text-muted-foreground font-medium">{testimonial.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="px-4 py-8 pb-24">
        <div className="max-w-lg mx-auto space-y-4">
          <Card className="bg-gradient-to-br from-primary to-primary-dark text-primary-foreground overflow-hidden shadow-xl">
            <CardContent className="p-6 text-center">
              <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-90" />
              <h2 className="text-xl font-bold mb-2">Prêt à réserver ?</h2>
              <p className="text-primary-foreground/90 mb-4">
                Obtenez un devis gratuit en quelques secondes
              </p>
              <Button asChild variant="secondary" size="lg" className="gap-2 shadow-lg">
                <Link to="/services">
                  Voir les services
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
          
          <Card className="border-2 border-primary/20">
            <CardContent className="p-4 text-center">
              <Phone className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground mb-1">
                Besoin d'aide ? Contactez-nous
              </p>
              <p className="font-bold text-primary text-lg">
                +221 XX XXX XX XX
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

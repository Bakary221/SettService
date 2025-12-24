import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  HelpCircle,
  Send,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';
import { toast } from 'sonner';

const faqs = [
  {
    question: "Comment réserver un service ?",
    answer: "C'est simple ! Choisissez votre service, sélectionnez la date et l'heure, indiquez votre adresse, et payez. Notre agent arrive à l'heure convenue."
  },
  {
    question: "Quels sont les modes de paiement acceptés ?",
    answer: "Nous acceptons Orange Money, Wave et les paiements en espèces à la livraison du service."
  },
  {
    question: "Puis-je annuler ou modifier ma réservation ?",
    answer: "Vous pouvez annuler gratuitement jusqu'à 2 heures avant le service. Les modifications sont possibles selon la disponibilité."
  },
  {
    question: "Les agents sont-ils qualifiés ?",
    answer: "Tous nos agents sont formés, équipés et vérifiés. Ils portent un uniforme SETT et une carte d'identification."
  },
  {
    question: "Que faire en cas de problème ?",
    answer: "Contactez-nous immédiatement au +221 XX XXX XX XX ou via WhatsApp. Nous résolvons tous les problèmes dans l'heure."
  },
  {
    question: "Proposez-vous des forfaits ?",
    answer: "Oui ! Nous proposons des forfaits mensuels pour le nettoyage régulier avec des tarifs préférentiels."
  }
];

const contactMethods = [
  {
    icon: Phone,
    title: "Téléphone",
    value: "+221 XX XXX XX XX",
    description: "Disponible 7j/7 de 7h à 19h",
    action: "tel:+221XXXXXXXXX"
  },
  {
    icon: MessageCircle,
    title: "WhatsApp",
    value: "+221 XX XXX XX XX",
    description: "Réponse en moins de 30 minutes",
    action: "https://wa.me/221XXXXXXXXX"
  },
  {
    icon: Mail,
    title: "Email",
    value: "contact@sett.sn",
    description: "Réponse sous 24h",
    action: "mailto:contact@sett.sn"
  }
];

export default function HelpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast.success('Message envoyé ! Nous vous répondrons sous 24h.');
    setFormData({ name: '', email: '', subject: '', message: '' });
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="flex items-center h-14 px-4 max-w-lg mx-auto">
          <Link to="/profile" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-lg text-foreground">Aide & Contact</span>
          </Link>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Emergency Contact */}
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
              <div>
                <h3 className="font-semibold text-destructive mb-1">Urgence ?</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Service interrompu ou problème urgent ?
                </p>
                <Button size="sm" variant="destructive" className="gap-2">
                  <Phone className="w-4 h-4" />
                  Appel d'urgence
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Methods */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              Nous contacter
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contactMethods.map((method, index) => (
              <a
                key={index}
                href={method.action}
                className="flex items-center gap-4 p-3 rounded-xl border hover:bg-muted/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <method.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{method.title}</h4>
                  <p className="text-sm text-primary font-medium">{method.value}</p>
                  <p className="text-xs text-muted-foreground">{method.description}</p>
                </div>
              </a>
            ))}
          </CardContent>
        </Card>

        {/* Business Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Horaires d'ouverture
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Lundi - Vendredi</span>
                <Badge variant="secondary">7h - 19h</Badge>
              </div>
              <div className="flex justify-between">
                <span>Samedi</span>
                <Badge variant="secondary">8h - 18h</Badge>
              </div>
              <div className="flex justify-between">
                <span>Dimanche</span>
                <Badge variant="secondary">9h - 17h</Badge>
              </div>
            </div>
            <div className="mt-4 p-3 bg-info/10 rounded-xl">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-info" />
                <span className="text-sm font-medium">Service d'urgence 24/7</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              Questions fréquentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Contact Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Envoyez-nous un message
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nom</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Votre nom"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Sujet</label>
                <Input
                  value={formData.subject}
                  onChange={(e) => handleInputChange('subject', e.target.value)}
                  placeholder="Objet de votre message"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Message</label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  placeholder="Décrivez votre demande..."
                  rows={4}
                  required
                />
              </div>

              <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Envoyer le message
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Notre localisation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold">Siège social</h4>
                <p className="text-sm text-muted-foreground">
                  Dakar, Sénégal
                </p>
              </div>
              <div className="h-32 bg-muted rounded-xl flex items-center justify-center">
                <MapPin className="w-8 h-8 text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Carte interactive</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Link to="/services">
            <Button variant="outline" className="w-full gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Réserver un service
            </Button>
          </Link>
          <Link to="/bookings">
            <Button variant="outline" className="w-full gap-2">
              <Clock className="w-4 h-4" />
              Mes réservations
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
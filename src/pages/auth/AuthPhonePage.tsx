import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Phone, Loader2 } from 'lucide-react';
import { authApi } from '@/services/api';
import { toast } from 'sonner';

export default function AuthPhonePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/services';
  
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Format phone for display
  const formatPhoneInput = (value: string) => {
    // Remove all non-digits
    let digits = value.replace(/\D/g, '');
    
    // Handle different input formats
    if (digits.startsWith('221')) {
      digits = digits.slice(3);
    }
    if (digits.startsWith('00221')) {
      digits = digits.slice(5);
    }
    
    // Limit to 9 digits
    digits = digits.slice(0, 9);
    
    return digits;
  };
  
  const getFullPhone = () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('221')) {
      return `+${digits}`;
    }
    return `+221${digits}`;
  };
  
  const validatePhone = (phoneNumber: string) => {
    const regex = /^\+2217[05678]\d{7}$/;
    return regex.test(phoneNumber);
  };
  
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneInput(e.target.value);
    setPhone(formatted);
    setError('');
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const fullPhone = getFullPhone();
    
    if (!validatePhone(fullPhone)) {
      setError('Numéro invalide — entrez un numéro sénégalais commençant par 77, 76, 75, 70 ou 78.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await authApi.sendOtp(fullPhone);
      toast.success(response.message);
      navigate(`/auth/verify?phone=${encodeURIComponent(fullPhone)}&otpId=${response.otpId}&redirect=${encodeURIComponent(redirect)}`);
    } catch (err) {
      setError((err as Error).message || 'Une erreur est survenue. Réessayez.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-background px-4 py-6">
      {/* Header */}
      <div className="flex items-center mb-8">
        <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </div>
      
      <div className="max-w-sm mx-auto">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <Phone className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Connexion</h1>
          <p className="text-muted-foreground mt-2">
            Entrez votre numéro de téléphone pour continuer
          </p>
        </div>
        
        {/* Form */}
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Numéro de téléphone
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    +221
                  </span>
                  <Input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="77 123 45 67"
                    className="pl-16 text-lg tracking-wide"
                    maxLength={12}
                    autoFocus
                  />
                </div>
                {error && (
                  <p className="text-sm text-destructive mt-2">{error}</p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Nous vous enverrons un code de vérification par SMS
                </p>
              </div>
              
              <Button 
                type="submit" 
                variant="cta"
                disabled={loading || phone.length < 9}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  'Recevoir le code'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        {/* Info */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          En continuant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
        </p>
      </div>
    </div>
  );
}

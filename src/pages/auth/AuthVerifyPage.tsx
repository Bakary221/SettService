import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, KeyRound, Loader2 } from 'lucide-react';
import { authApi } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

export default function AuthVerifyPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const phone = searchParams.get('phone') || '';
  const otpId = searchParams.get('otpId') || '0';
  const redirect = searchParams.get('redirect') || '/services';
  
  const { setClient } = useAuthStore();
  
  const [code, setCode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resending, setResending] = useState(false);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);
  
  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    
    if (!/^\d*$/.test(value)) return;
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError('');
    
    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
    
    // Auto-submit when complete
    if (value && index === 3) {
      const fullCode = newCode.join('');
      if (fullCode.length === 4) {
        handleVerify(fullCode);
      }
    }
  };
  
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };
  
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    const newCode = [...code];
    for (let i = 0; i < pasted.length; i++) {
      newCode[i] = pasted[i];
    }
    setCode(newCode);
    if (pasted.length === 4) {
      handleVerify(pasted);
    }
  };
  
  const handleVerify = async (fullCode: string) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await authApi.verifyOtp(phone, fullCode, otpId);
      setClient(response.client, response.token);
      toast.success('Connexion réussie !');
      navigate(redirect);
    } catch (err) {
      setError((err as Error).message || 'Code incorrect. Vérifiez et réessayez.');
      setCode(['', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };
  
  const handleResend = async () => {
    setResending(true);
    try {
      const response = await authApi.sendOtp(phone);
      toast.success(response.message);
      // Update URL with new otpId
      navigate(`/auth/verify?phone=${encodeURIComponent(phone)}&otpId=${response.otpId}&redirect=${encodeURIComponent(redirect)}`, { replace: true });
    } catch (err) {
      toast.error((err as Error).message || 'Erreur lors du renvoi du code.');
    } finally {
      setResending(false);
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join('');
    if (fullCode.length === 4) {
      handleVerify(fullCode);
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
            <KeyRound className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Vérification</h1>
          <p className="text-muted-foreground mt-2">
            Entrez le code envoyé au {phone.slice(0, 8)}****
          </p>
        </div>
        
        {/* OTP Input */}
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center gap-3" onPaste={handlePaste}>
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-14 h-14 text-center text-2xl font-bold rounded-2xl border-2 border-input bg-card focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    disabled={loading}
                  />
                ))}
              </div>
              
              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}
              
              <Button 
                type="submit" 
                variant="cta"
                disabled={loading || code.some((d) => !d)}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Vérification...
                  </>
                ) : (
                  'Vérifier'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        {/* Resend */}
        <div className="text-center mt-6">
          <p className="text-sm text-muted-foreground mb-2">
            Vous n'avez pas reçu le code ?
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResend}
            disabled={resending}
          >
            {resending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-1" />
                Envoi...
              </>
            ) : (
              'Renvoyer le code'
            )}
          </Button>
        </div>
        
        {/* Dev hint */}
        <p className="text-center text-xs text-muted-foreground mt-8 p-3 bg-secondary rounded-xl">
          💡 Mode dev : Le code OTP est affiché dans la console du navigateur
        </p>
      </div>
    </div>
  );
}

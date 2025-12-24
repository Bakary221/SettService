import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/authStore';
import { Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';

// Mock admin credentials from db.json
const MOCK_ADMIN = {
  id: '1',
  email: 'admin@sett.sn',
  password: 'test123',
  name: 'Admin Sett'
};

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { setAdmin, isAdminAuthenticated } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already authenticated
  if (isAdminAuthenticated) {
    navigate('/admin', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock authentication
    if (email === MOCK_ADMIN.email && password === MOCK_ADMIN.password) {
      setAdmin(
        { id: MOCK_ADMIN.id, email: MOCK_ADMIN.email, name: MOCK_ADMIN.name, passwordHash: 'test' },
        'admin-jwt-token-simulated'
      );
      toast.success('Connexion réussie');
      navigate('/admin');
    } else {
      toast.error('Email ou mot de passe incorrect');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-bold text-2xl">S</span>
          </div>
          <CardTitle className="text-2xl">Sett Admin</CardTitle>
          <CardDescription>
            Connectez-vous pour accéder au tableau de bord
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@sett.sn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>

          {/* Dev credentials hint */}
          <div className="mt-6 p-4 bg-muted rounded-xl text-sm">
            <p className="font-medium text-foreground mb-2">🔐 Identifiants de test :</p>
            <p className="text-muted-foreground">Email: <code className="bg-background px-1 rounded">admin@sett.sn</code></p>
            <p className="text-muted-foreground">Mot de passe: <code className="bg-background px-1 rounded">test123</code></p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

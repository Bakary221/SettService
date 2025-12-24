import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Settings, 
  MapPin, 
  CreditCard, 
  Bell, 
  Clock,
  Save,
  Plus,
  X
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [zones, setZones] = useState(['Dakar', 'Thiès', 'Mbour']);
  const [newZone, setNewZone] = useState('');
  const [settings, setSettings] = useState({
    minBookingHours: 2,
    maxBookingsPerDay: 10,
    enableOrangeMoney: true,
    enableWave: true,
    enableCash: true,
    enableNotifications: true,
    notifyOnNewBooking: true,
    notifyOnPayment: true,
  });

  const handleAddZone = () => {
    if (newZone.trim() && !zones.includes(newZone.trim())) {
      setZones([...zones, newZone.trim()]);
      setNewZone('');
      toast.success('Zone ajoutée');
    }
  };

  const handleRemoveZone = (zone: string) => {
    setZones(zones.filter(z => z !== zone));
    toast.success('Zone supprimée');
  };

  const handleSave = () => {
    // Simulate saving
    toast.success('Paramètres enregistrés');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Paramètres</h1>
        <Button onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />
          Enregistrer
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Service zones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Zones desservies
            </CardTitle>
            <CardDescription>
              Définissez les zones géographiques où vos services sont disponibles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {zones.map((zone) => (
                <Badge key={zone} variant="secondary" className="text-sm px-3 py-1">
                  {zone}
                  <button
                    onClick={() => handleRemoveZone(zone)}
                    className="ml-2 hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Nouvelle zone..."
                value={newZone}
                onChange={(e) => setNewZone(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddZone()}
              />
              <Button onClick={handleAddZone} size="icon">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Payment methods */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Méthodes de paiement
            </CardTitle>
            <CardDescription>
              Activez ou désactivez les modes de paiement acceptés
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm">
                  OM
                </div>
                <span className="font-medium">Orange Money</span>
              </div>
              <Switch
                checked={settings.enableOrangeMoney}
                onCheckedChange={(checked) => 
                  setSettings({ ...settings, enableOrangeMoney: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-muted rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center text-white font-bold text-sm">
                  W
                </div>
                <span className="font-medium">Wave</span>
              </div>
              <Switch
                checked={settings.enableWave}
                onCheckedChange={(checked) => 
                  setSettings({ ...settings, enableWave: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-muted rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center text-white font-bold text-sm">
                  💵
                </div>
                <span className="font-medium">Espèces à la prestation</span>
              </div>
              <Switch
                checked={settings.enableCash}
                onCheckedChange={(checked) => 
                  setSettings({ ...settings, enableCash: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Booking settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Paramètres de réservation
            </CardTitle>
            <CardDescription>
              Configurez les contraintes de réservation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Délai minimum avant réservation (heures)</Label>
              <Input
                type="number"
                value={settings.minBookingHours}
                onChange={(e) => 
                  setSettings({ ...settings, minBookingHours: parseInt(e.target.value) })
                }
                min={1}
                max={48}
              />
              <p className="text-sm text-muted-foreground">
                Les clients ne peuvent pas réserver moins de {settings.minBookingHours}h à l'avance
              </p>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Maximum de réservations par jour</Label>
              <Input
                type="number"
                value={settings.maxBookingsPerDay}
                onChange={(e) => 
                  setSettings({ ...settings, maxBookingsPerDay: parseInt(e.target.value) })
                }
                min={1}
                max={50}
              />
              <p className="text-sm text-muted-foreground">
                Limite le nombre total de réservations acceptées par jour
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Gérez les notifications administrateur
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Notifications activées</p>
                <p className="text-sm text-muted-foreground">
                  Recevoir des alertes pour les événements importants
                </p>
              </div>
              <Switch
                checked={settings.enableNotifications}
                onCheckedChange={(checked) => 
                  setSettings({ ...settings, enableNotifications: checked })
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Nouvelle réservation</p>
                <p className="text-sm text-muted-foreground">
                  Alerte quand un client effectue une réservation
                </p>
              </div>
              <Switch
                checked={settings.notifyOnNewBooking}
                onCheckedChange={(checked) => 
                  setSettings({ ...settings, notifyOnNewBooking: checked })
                }
                disabled={!settings.enableNotifications}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Paiement reçu</p>
                <p className="text-sm text-muted-foreground">
                  Alerte quand un paiement est confirmé
                </p>
              </div>
              <Switch
                checked={settings.notifyOnPayment}
                onCheckedChange={(checked) => 
                  setSettings({ ...settings, notifyOnPayment: checked })
                }
                disabled={!settings.enableNotifications}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

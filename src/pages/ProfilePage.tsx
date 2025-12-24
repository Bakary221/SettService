import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Phone, MapPin, LogOut, ChevronRight, Bell, Star, Calendar, CreditCard, Settings, Heart, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { bookingsApi } from '@/services/api';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import type { Address } from '@/types';

export default function ProfilePage() {
  const { client, isAuthenticated, logout, updateClient } = useAuthStore();
  const { notifications, unreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressForm, setAddressForm] = useState({
    label: '',
    details: '',
    lat: 14.6937,
    lng: -17.44406
  });

  const { data: bookings } = useQuery({
    queryKey: ['bookings', client?.id],
    queryFn: () => bookingsApi.getByClient(client!.id),
    enabled: !!client,
  });

  if (!isAuthenticated) {
    return <Navigate to="/auth/phone?redirect=/profile" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const resetAddressForm = () => {
    setAddressForm({
      label: '',
      details: '',
      lat: 14.6937,
      lng: -17.44406
    });
  };

  const handleAddAddress = () => {
    if (!client) return;

    const newAddress: Address = {
      id: Date.now().toString(),
      label: addressForm.label,
      details: addressForm.details,
      lat: addressForm.lat,
      lng: addressForm.lng
    };

    const updatedAddresses = [...(client.addresses || []), newAddress];
    updateClient({ addresses: updatedAddresses });
    setIsAddAddressOpen(false);
    resetAddressForm();
    toast.success('Adresse ajoutée avec succès');
  };

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address);
    setAddressForm({
      label: address.label,
      details: address.details,
      lat: address.lat,
      lng: address.lng
    });
    setIsAddAddressOpen(true);
  };

  const handleUpdateAddress = () => {
    if (!client || !editingAddress) return;

    const updatedAddress: Address = {
      ...editingAddress,
      label: addressForm.label,
      details: addressForm.details,
      lat: addressForm.lat,
      lng: addressForm.lng
    };

    const updatedAddresses = client.addresses?.map(addr =>
      addr.id === editingAddress.id ? updatedAddress : addr
    ) || [];

    updateClient({ addresses: updatedAddresses });
    setIsAddAddressOpen(false);
    setEditingAddress(null);
    resetAddressForm();
    toast.success('Adresse mise à jour');
  };

  const handleDeleteAddress = (addressId: string) => {
    if (!client) return;

    const updatedAddresses = client.addresses?.filter(addr => addr.id !== addressId) || [];
    updateClient({ addresses: updatedAddresses });
    toast.success('Adresse supprimée');
  };

  const handleCancel = () => {
    setIsAddAddressOpen(false);
    setEditingAddress(null);
    resetAddressForm();
  };

  // Calculate stats
  const totalBookings = bookings?.length || 0;
  const completedBookings = bookings?.filter(b => b.status === 'completed').length || 0;
  const totalSpent = bookings?.reduce((sum, b) => sum + b.price, 0) || 0;
  const averageRating = 4.8; // Mock data

  const recentBookings = bookings?.slice(0, 3) || [];

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'completed' as const;
      case 'pending':
        return 'pending' as const;
      case 'accepted':
        return 'accepted' as const;
      case 'en_route':
        return 'en_route' as const;
      case 'in_progress':
        return 'in_progress' as const;
      case 'cancelled':
        return 'cancelled' as const;
      default:
        return 'secondary' as const;
    }
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="flex items-center h-14 px-4 max-w-lg mx-auto">
          <h1 className="font-semibold text-foreground">Mon Profil</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="overview">Aperçu</TabsTrigger>
            <TabsTrigger value="bookings">Réservations</TabsTrigger>
            <TabsTrigger value="settings">Paramètres</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* User Info */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center">
                    <User className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-foreground">{client?.name || 'Client'}</h2>
                    <p className="text-muted-foreground flex items-center gap-1 mb-2">
                      <Phone className="w-4 h-4" />
                      {client?.phone}
                    </p>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 fill-warning text-warning" />
                      <span className="text-sm font-medium">{averageRating}</span>
                      <span className="text-sm text-muted-foreground">({completedBookings} avis)</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Calendar className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <div className="text-2xl font-bold text-primary">{totalBookings}</div>
                  <p className="text-xs text-muted-foreground">Réservations</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <CreditCard className="w-8 h-8 mx-auto mb-2 text-success" />
                  <div className="text-2xl font-bold text-success">{totalSpent.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">F CFA dépensés</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link to="/services">
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar className="w-4 h-4 mr-2" />
                    Réserver un service
                  </Button>
                </Link>
                <Link to="/bookings">
                  <Button variant="outline" className="w-full justify-start">
                    <Calendar className="w-4 h-4 mr-2" />
                    Mes réservations
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Réservations récentes</CardTitle>
              </CardHeader>
              <CardContent>
                {recentBookings.length > 0 ? (
                  <div className="space-y-3">
                    {recentBookings.map((booking) => (
                      <Link key={booking.id} to={`/booking/${booking.id}`}>
                        <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors">
                          <div>
                            <p className="font-medium">Réservation #{booking.id}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(booking.scheduledAt), "d MMM yyyy 'à' HH:mm", { locale: fr })}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge variant={getStatusVariant(booking.status)}>
                              {booking.status}
                            </Badge>
                            <p className="text-sm font-medium mt-1">{booking.price.toLocaleString()} F</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    Aucune réservation trouvée
                  </p>
                )}
              </CardContent>
            </Card>

            <Link to="/bookings">
              <Button variant="outline" className="w-full">
                Voir toutes les réservations
              </Button>
            </Link>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            {/* Addresses */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Mes adresses</CardTitle>
                  <Dialog open={isAddAddressOpen} onOpenChange={setIsAddAddressOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="gap-2" onClick={() => {
                        setEditingAddress(null);
                        resetAddressForm();
                      }}>
                        <Plus className="w-4 h-4" />
                        Ajouter
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>
                          {editingAddress ? 'Modifier l\'adresse' : 'Ajouter une adresse'}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="label">Nom de l'adresse</Label>
                          <Input
                            id="label"
                            value={addressForm.label}
                            onChange={(e) => setAddressForm(prev => ({ ...prev, label: e.target.value }))}
                            placeholder="ex: Maison, Bureau, etc."
                          />
                        </div>
                        <div>
                          <Label htmlFor="details">Adresse complète</Label>
                          <Input
                            id="details"
                            value={addressForm.details}
                            onChange={(e) => setAddressForm(prev => ({ ...prev, details: e.target.value }))}
                            placeholder="Numéro, rue, quartier, ville"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={editingAddress ? handleUpdateAddress : handleAddAddress}
                            disabled={!addressForm.label.trim() || !addressForm.details.trim()}
                            className="flex-1 gap-2"
                          >
                            <Save className="w-4 h-4" />
                            {editingAddress ? 'Modifier' : 'Ajouter'}
                          </Button>
                          <Button variant="outline" onClick={handleCancel} className="gap-2">
                            <X className="w-4 h-4" />
                            Annuler
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {client?.addresses && client.addresses.length > 0 ? (
                  <div className="space-y-3">
                    {client.addresses.map((addr) => (
                      <div key={addr.id} className="flex items-start gap-3 p-3 bg-secondary/50 rounded-xl">
                        <MapPin className="w-4 h-4 text-primary mt-0.5" />
                        <div className="flex-1">
                          <p className="font-medium text-foreground text-sm">{addr.label}</p>
                          <p className="text-xs text-muted-foreground">{addr.details}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleEditAddress(addr)}
                            className="h-8 w-8"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleDeleteAddress(addr.id!)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground mb-3">Aucune adresse enregistrée</p>
                    <Button size="sm" onClick={() => setIsAddAddressOpen(true)} className="gap-2">
                      <Plus className="w-4 h-4" />
                      Ajouter ma première adresse
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Notifications</p>
                      <p className="text-sm text-muted-foreground">
                        {unreadCount} notification{unreadCount !== 1 ? 's' : ''} non lue{unreadCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{notifications.length}</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Help & Support */}
            <Link to="/help">
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <span className="font-medium text-foreground">Aide & Contact</span>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>

            {/* Logout */}
            <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Se déconnecter
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

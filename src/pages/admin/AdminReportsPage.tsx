import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Download, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  BarChart3,
  PieChart
} from 'lucide-react';
import { bookingsApi, servicesApi } from '@/services/api';
import type { Booking, Service } from '@/types';
import { format, subDays, isWithinInterval, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';

export default function AdminReportsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [bookingsData, servicesData] = await Promise.all([
        bookingsApi.getAll(),
        servicesApi.getAll()
      ]);
      setBookings(bookingsData);
      setServices(servicesData);
    } catch (error) {
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const bookingDate = parseISO(booking.scheduledAt);
    return isWithinInterval(bookingDate, {
      start: parseISO(dateFrom),
      end: parseISO(dateTo)
    });
  });

  const completedBookings = filteredBookings.filter(b => b.status === 'completed');
  const totalRevenue = completedBookings.reduce((sum, b) => sum + (b.price || 0), 0);
  const avgBookingValue = completedBookings.length > 0 
    ? totalRevenue / completedBookings.length 
    : 0;

  // Service stats
  const serviceStats = services.map(service => {
    const serviceBookings = filteredBookings.filter(b => b.serviceId === service.id);
    const revenue = serviceBookings
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + (b.price || 0), 0);
    return {
      service,
      count: serviceBookings.length,
      revenue
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Status distribution
  const statusDistribution = {
    pending: filteredBookings.filter(b => b.status === 'pending').length,
    accepted: filteredBookings.filter(b => b.status === 'accepted').length,
    in_progress: filteredBookings.filter(b => b.status === 'in_progress').length,
    completed: filteredBookings.filter(b => b.status === 'completed').length,
    cancelled: filteredBookings.filter(b => b.status === 'cancelled').length,
  };

  const exportCSV = () => {
    const headers = ['Date', 'Service', 'Statut', 'Prix', 'Paiement'];
    const rows = filteredBookings.map(b => [
      format(new Date(b.scheduledAt), 'dd/MM/yyyy HH:mm'),
      services.find(s => s.id === b.serviceId)?.title || `Service #${b.serviceId}`,
      b.status,
      b.price,
      b.paymentStatus
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapport-${dateFrom}-${dateTo}.csv`;
    a.click();
    toast.success('Rapport exporté');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Rapports</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Rapports</h1>
        <Button onClick={exportCSV}>
          <Download className="w-4 h-4 mr-2" />
          Exporter CSV
        </Button>
      </div>

      {/* Date filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>Date de début</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Date de fin</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <Badge variant="secondary" className="h-10 px-4">
              {filteredBookings.length} réservations
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* KPI Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Chiffre d'affaires</p>
                <p className="text-2xl font-bold">{totalRevenue.toLocaleString()} F</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Réservations terminées</p>
                <p className="text-2xl font-bold">{completedBookings.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Panier moyen</p>
                <p className="text-2xl font-bold">{Math.round(avgBookingValue).toLocaleString()} F</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <PieChart className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Taux de complétion</p>
                <p className="text-2xl font-bold">
                  {filteredBookings.length > 0 
                    ? Math.round((completedBookings.length / filteredBookings.length) * 100)
                    : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top services */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Top services
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {serviceStats.slice(0, 5).map(({ service, count, revenue }, index) => (
                <div key={service.id} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{service.title}</p>
                    <p className="text-sm text-muted-foreground">{count} réservations</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{revenue.toLocaleString()} F</p>
                  </div>
                </div>
              ))}
              {serviceStats.length === 0 && (
                <p className="text-muted-foreground text-center py-4">
                  Aucune donnée pour cette période
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Status distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Répartition des statuts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl">
                <span className="font-medium">En attente</span>
                <Badge variant="secondary">{statusDistribution.pending}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 rounded-xl">
                <span className="font-medium">Acceptées</span>
                <Badge variant="secondary">{statusDistribution.accepted}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-950/20 rounded-xl">
                <span className="font-medium">En cours</span>
                <Badge variant="secondary">{statusDistribution.in_progress}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-xl">
                <span className="font-medium">Terminées</span>
                <Badge variant="default">{statusDistribution.completed}</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 rounded-xl">
                <span className="font-medium">Annulées</span>
                <Badge variant="destructive">{statusDistribution.cancelled}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

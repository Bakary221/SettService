import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Activity,
  Target,
  Award,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { statsApi, bookingsApi, servicesApi, agentsApi } from '@/services/api';
import type { Booking, DashboardStats, Service, Agent } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';

const statusLabels: Record<string, string> = {
  pending: 'En attente',
  accepted: 'Acceptée',
  en_route: 'En route',
  in_progress: 'En cours',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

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


export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Calculate additional metrics
  const totalBookings = recentBookings.length;
  const completedBookings = recentBookings.filter(b => b.status === 'completed').length;
  const pendingBookings = recentBookings.filter(b => b.status === 'pending').length;
  const inProgressBookings = recentBookings.filter(b => b.status === 'in_progress').length;
  const completionRate = totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0;

  const availableAgents = agents.filter(a => a.status === 'available').length;
  const busyAgents = agents.filter(a => a.status === 'busy').length;
  const totalAgents = agents.length;
  const agentUtilization = totalAgents > 0 ? (busyAgents / totalAgents) * 100 : 0;

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, bookingsData, servicesData, agentsData] = await Promise.all([
          statsApi.getDashboard(),
          bookingsApi.getAll(),
          servicesApi.getAll(),
          agentsApi.getAll()
        ]);
        setStats(statsData);
        setRecentBookings(bookingsData.slice(0, 8));
        setServices(servicesData);
        setAgents(agentsData);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-24" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
            Dashboard SETT Services
          </h1>
          <p className="text-muted-foreground mt-1">
            {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="px-3 py-1">
            <Activity className="w-3 h-3 mr-1" />
            En ligne
          </Badge>
        </div>
      </div>

      {/* KPI Cards - Enhanced */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                Réservations Aujourd'hui
              </CardTitle>
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-1">
              {totalBookings}
            </div>
            <div className="flex items-center text-xs text-blue-600 dark:text-blue-400">
              <ArrowUpRight className="w-3 h-3 mr-1" />
              +{completedBookings} terminées
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/50 dark:to-green-900/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-green-700 dark:text-green-300">
                Chiffre d'Affaires
              </CardTitle>
              <div className="p-2 bg-green-500/10 rounded-lg">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900 dark:text-green-100 mb-1">
              {(stats?.monthlyRevenue || 0).toLocaleString()} F
            </div>
            <div className="flex items-center text-xs text-green-600 dark:text-green-400">
              <TrendingUp className="w-3 h-3 mr-1" />
              +12% vs mois dernier
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/50 dark:to-purple-900/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-purple-700 dark:text-purple-300">
                Taux de Satisfaction
              </CardTitle>
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Award className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900 dark:text-purple-100 mb-1">
              {completionRate.toFixed(0)}%
            </div>
            <div className="flex items-center text-xs text-purple-600 dark:text-purple-400">
              <Target className="w-3 h-3 mr-1" />
              Taux de complétion
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/50 dark:to-orange-900/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-orange-700 dark:text-orange-300">
                Agents Actifs
              </CardTitle>
              <div className="p-2 bg-orange-500/10 rounded-lg">
                <Users className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-900 dark:text-orange-100 mb-1">
              {availableAgents}/{totalAgents}
            </div>
            <div className="flex items-center text-xs text-orange-600 dark:text-orange-400">
              <Activity className="w-3 h-3 mr-1" />
              {busyAgents} en service
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Performance Opérationnelle
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Taux de complétion</span>
                <span className="font-medium">{completionRate.toFixed(1)}%</span>
              </div>
              <Progress value={completionRate} className="h-2" />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Utilisation agents</span>
                <span className="font-medium">{agentUtilization.toFixed(1)}%</span>
              </div>
              <Progress value={agentUtilization} className="h-2" />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{completedBookings}</div>
                <div className="text-xs text-muted-foreground">Terminées</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-600">{pendingBookings}</div>
                <div className="text-xs text-muted-foreground">En attente</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Services Populaires
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {services.slice(0, 4).map((service, index) => {
                const serviceBookings = recentBookings.filter(b => b.serviceId === service.id).length;
                const percentage = totalBookings > 0 ? (serviceBookings / totalBookings) * 100 : 0;

                return (
                  <div key={service.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{service.title}</p>
                      <div className="flex items-center gap-2">
                        <Progress value={percentage} className="h-1 flex-1" />
                        <span className="text-xs text-muted-foreground">{serviceBookings}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Actions Prioritaires
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/admin/bookings">
              <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl hover:bg-amber-100 dark:hover:bg-amber-950/30 transition-colors cursor-pointer">
                <div>
                  <p className="font-medium text-amber-800 dark:text-amber-200">
                    Réservations en attente
                  </p>
                  <p className="text-sm text-amber-600 dark:text-amber-400">
                    {pendingBookings} à traiter immédiatement
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-amber-600" />
              </div>
            </Link>

            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-xl">
              <div>
                <p className="font-medium text-blue-800 dark:text-blue-200">
                  Agents disponibles
                </p>
                <p className="text-sm text-blue-600 dark:text-blue-400">
                  {availableAgents} prêt(s) pour intervention
                </p>
              </div>
              <Badge variant="outline" className="border-blue-500 text-blue-600">
                {availableAgents}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-xl">
              <div>
                <p className="font-medium text-green-800 dark:text-green-200">
                  Revenus du jour
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  {recentBookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.price || 0), 0).toLocaleString()} F CFA
                </p>
              </div>
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activité Récente
            </CardTitle>
            <Link to="/admin/bookings">
              <Button variant="outline" size="sm">
                Voir tout
                <ArrowUpRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground">Aucune activité récente</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentBookings.slice(0, 6).map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${
                      booking.status === 'completed' ? 'bg-green-500' :
                      booking.status === 'in_progress' ? 'bg-blue-500' :
                      booking.status === 'pending' ? 'bg-amber-500' : 'bg-gray-500'
                    }`} />
                    <div>
                      <p className="font-medium">Réservation #{booking.id}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(booking.scheduledAt), "d MMM yyyy à HH:mm", { locale: fr })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={getStatusVariant(booking.status)} className="mb-1">
                      {statusLabels[booking.status]}
                    </Badge>
                    <p className="text-sm font-medium">{booking.price?.toLocaleString()} F</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

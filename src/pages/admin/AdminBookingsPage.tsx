import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, Filter, Eye, UserPlus, Download } from 'lucide-react';
import { bookingsApi, agentsApi } from '@/services/api';
import type { Booking, Agent } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { DataTablePagination } from '@/components/ui/pagination';

const statusOptions = [
  { value: 'all', label: 'Tous les statuts' },
  { value: 'pending', label: 'En attente' },
  { value: 'accepted', label: 'Acceptée' },
  { value: 'en_route', label: 'En route' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'completed', label: 'Terminée' },
  { value: 'cancelled', label: 'Annulée' },
];

const statusLabels: Record<string, string> = {
  pending: 'En attente',
  accepted: 'Acceptée',
  en_route: 'En route',
  in_progress: 'En cours',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

const statusColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  accepted: 'outline',
  en_route: 'outline',
  in_progress: 'default',
  completed: 'default',
  cancelled: 'destructive',
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 2;

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = booking.id.toString().includes(searchQuery) ||
      booking.address.details?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBookings = filteredBookings.slice(startIndex, endIndex);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [bookingsData, agentsData] = await Promise.all([
        bookingsApi.getAll(),
        agentsApi.getAll()
      ]);
      setBookings(bookingsData);
      setAgents(agentsData);
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast.error('Erreur lors du chargement des réservations');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      await bookingsApi.update(bookingId, { status: newStatus as Booking['status'] });
      setBookings(bookings.map(b =>
        b.id === bookingId ? { ...b, status: newStatus as Booking['status'] } : b
      ));
      toast.success('Statut mis à jour');
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleAssignAgent = async (bookingId: string, agentId: string) => {
    try {
      const updatedAgentId = agentId === '' ? null : agentId;
      await bookingsApi.update(bookingId, { agentId: updatedAgentId });
      setBookings(bookings.map(b =>
        b.id === bookingId ? { ...b, agentId: updatedAgentId } : b
      ));
      toast.success('Agent assigné');
    } catch (error) {
      toast.error('Erreur lors de l\'assignation');
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Date', 'Statut', 'Prix', 'Adresse', 'Agent'];
    const rows = currentBookings.map(b => [
      b.id,
      format(new Date(b.scheduledAt), 'dd/MM/yyyy HH:mm'),
      statusLabels[b.status],
      b.price,
      b.address.details || '',
      agents.find(a => a.id === b.agentId)?.name || 'Non assigné'
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservations-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    toast.success('Export CSV téléchargé');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Réservations</h1>
        <Card>
          <CardContent className="p-8">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-muted rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Réservations</h1>
        <Button onClick={exportCSV} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Exporter CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par ID ou adresse..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Date prévue</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Prix</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentBookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Aucune réservation trouvée
                  </TableCell>
                </TableRow>
              ) : (
                currentBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-medium">#{booking.id}</TableCell>
                    <TableCell>
                      {format(new Date(booking.scheduledAt), "d MMM yyyy à HH:mm", { locale: fr })}
                    </TableCell>
                    <TableCell>Service #{booking.serviceId}</TableCell>
                    <TableCell>
                      <Select
                        value={booking.status}
                        onValueChange={(value) => handleStatusChange(booking.id, value)}
                      >
                        <SelectTrigger className="w-[140px]">
                          <Badge variant={statusColors[booking.status]}>
                            {statusLabels[booking.status]}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.filter(o => o.value !== 'all').map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{booking.price?.toLocaleString()} F</TableCell>
                    <TableCell>
                      <Select
                        value={booking.agentId && agents.find(a => a.id === booking.agentId) ? booking.agentId : ''}
                        onValueChange={(value) => handleAssignAgent(booking.id, value)}
                        disabled={agents.length === 0}
                      >
                        <SelectTrigger className="w-[140px]">
                          <SelectValue placeholder="Assigner">
                            {agents.find(a => a.id === booking.agentId)?.name || 'Non assigné'}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Non assigné</SelectItem>
                          {agents.map((agent) => (
                            <SelectItem key={agent.id} value={agent.id}>
                              {agent.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {filteredBookings.length > itemsPerPage && (
        <DataTablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filteredBookings.length}
          itemsPerPage={itemsPerPage}
        />
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Réservation #{selectedBooking?.id}</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date prévue</p>
                  <p className="font-medium">
                    {format(new Date(selectedBooking.scheduledAt), "d MMMM yyyy à HH:mm", { locale: fr })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <Badge variant={statusColors[selectedBooking.status]}>
                    {statusLabels[selectedBooking.status]}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Prix</p>
                  <p className="font-medium">{selectedBooking.price?.toLocaleString()} F</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Paiement</p>
                  <Badge variant={selectedBooking.paymentStatus === 'paid' ? 'default' : 'secondary'}>
                    {selectedBooking.paymentStatus === 'paid' ? 'Payé' : 'En attente'}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Adresse</p>
                <p className="font-medium">{selectedBooking.address.details || 'Non précisée'}</p>
                <p className="text-sm text-muted-foreground">
                  Lat: {selectedBooking.address.lat}, Lng: {selectedBooking.address.lng}
                </p>
              </div>
              {selectedBooking.options && selectedBooking.options.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground">Options</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedBooking.options.map((option, i) => (
                      <Badge key={i} variant="outline">{option}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {selectedBooking.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="font-medium">{selectedBooking.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

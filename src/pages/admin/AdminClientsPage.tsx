import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Eye, Phone, MapPin, Calendar } from 'lucide-react';
import { clientsApi, bookingsApi } from '@/services/api';
import type { Client, Booking } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { DataTablePagination } from '@/components/ui/pagination';

export default function AdminClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 1;

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const loadData = async () => {
    try {
      const [clientsData, bookingsData] = await Promise.all([
        clientsApi.getAll(),
        bookingsApi.getAll()
      ]);
      setClients(clientsData);
      setBookings(bookingsData);
    } catch (error) {
      toast.error('Erreur lors du chargement des clients');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredClients = clients.filter((client) =>
    client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.phone.includes(searchQuery)
  );

  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentClients = filteredClients.slice(startIndex, endIndex);

  const getClientBookingsCount = (clientId: string) => {
    return bookings.filter(b => b.clientId === clientId).length;
  };

  const getClientTotalSpent = (clientId: string) => {
    return bookings
      .filter((b: Booking) => b.clientId === clientId && b.status === 'completed')
      .reduce((sum, b) => sum + (b.price || 0), 0);
  };

  const getClientBookings = (clientId: string) => {
    return bookings.filter(b => b.clientId === clientId);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Clients</h1>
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
        <h1 className="text-3xl font-bold">Clients</h1>
        <Badge variant="secondary" className="text-base px-4 py-2">
          {clients.length} clients
        </Badge>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou téléphone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Téléphone</TableHead>
                <TableHead>Adresses</TableHead>
                <TableHead>Réservations</TableHead>
                <TableHead>Total dépensé</TableHead>
                <TableHead>Inscrit le</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentClients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Aucun client trouvé
                  </TableCell>
                </TableRow>
              ) : (
                currentClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell className="font-medium">
                      {client.name || 'Client anonyme'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        {client.phone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {client.addresses?.length || 0} adresse(s)
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {getClientBookingsCount(client.id)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {getClientTotalSpent(client.id).toLocaleString()} F
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(client.createdAt), "d MMM yyyy", { locale: fr })}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedClient(client)}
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
      {filteredClients.length > itemsPerPage && (
        <DataTablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filteredClients.length}
          itemsPerPage={itemsPerPage}
        />
      )}

      {/* Client Detail Dialog */}
      <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails du client</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-6">
              {/* Client info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nom</p>
                  <p className="font-medium">{selectedClient.name || 'Non renseigné'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Téléphone</p>
                  <p className="font-medium flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    {selectedClient.phone}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total réservations</p>
                  <p className="font-medium">{getClientBookingsCount(selectedClient.id)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total dépensé</p>
                  <p className="font-medium">{getClientTotalSpent(selectedClient.id).toLocaleString()} F</p>
                </div>
              </div>

              {/* Addresses */}
              {selectedClient.addresses && selectedClient.addresses.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Adresses enregistrées
                  </h4>
                  <div className="space-y-2">
                    {selectedClient.addresses.map((address) => (
                      <div key={address.id} className="p-3 bg-muted rounded-xl">
                        <p className="font-medium">{address.label}</p>
                        <p className="text-sm text-muted-foreground">{address.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent bookings */}
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Réservations récentes
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {getClientBookings(selectedClient.id).length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">
                      Aucune réservation
                    </p>
                  ) : (
                    getClientBookings(selectedClient.id).map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 bg-muted rounded-xl">
                        <div>
                          <p className="font-medium">Réservation #{booking.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(booking.scheduledAt), "d MMM yyyy à HH:mm", { locale: fr })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{booking.price?.toLocaleString()} F</p>
                          <Badge variant="secondary" className="text-xs">
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

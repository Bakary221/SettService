import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { servicesApi } from '@/services/api';
import { ServiceCard } from '@/components/services/ServiceCard';
import { CategoryFilter } from '@/components/services/CategoryFilter';
import { ServiceCardSkeleton } from '@/components/common/LoadingSpinner';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  
  const { data: services, isLoading } = useQuery({
    queryKey: ['services', category, search],
    queryFn: () => servicesApi.getAll({
      category: category !== 'all' ? category : undefined,
      q: search || undefined,
    }),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
  });
  
  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    if (newCategory !== 'all') {
      setSearchParams({ category: newCategory });
    } else {
      setSearchParams({});
    }
  };
  
  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">Nos Services</h1>
        <p className="text-muted-foreground">Choisissez le service qui vous convient</p>
      </div>
      
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Rechercher un service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-12"
        />
      </div>
      
      {/* Categories */}
      <div className="mb-6">
        <CategoryFilter selected={category} onChange={handleCategoryChange} />
      </div>
      
      {/* Services Grid */}
      <div className="grid gap-4">
        {isLoading ? (
          <>
            <ServiceCardSkeleton />
            <ServiceCardSkeleton />
            <ServiceCardSkeleton />
          </>
        ) : services && services.length > 0 ? (
          services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Aucun service trouvé</p>
          </div>
        )}
      </div>
    </div>
  );
}

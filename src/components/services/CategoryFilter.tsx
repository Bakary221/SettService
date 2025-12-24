import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Home, Car, Building2, PartyPopper } from 'lucide-react';

const categories = [
  { id: 'all', label: 'Tous', icon: null },
  { id: 'maison', label: 'Maison', icon: Home },
  { id: 'voiture', label: 'Voiture', icon: Car },
  { id: 'professionnel', label: 'Pro', icon: Building2 },
  { id: 'evenement', label: 'Événement', icon: PartyPopper },
];

interface CategoryFilterProps {
  selected: string;
  onChange: (category: string) => void;
}

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
      {categories.map((cat) => (
        <Button
          key={cat.id}
          variant={selected === cat.id ? 'default' : 'outline'}
          size="sm"
          onClick={() => onChange(cat.id)}
          className={cn(
            "flex-shrink-0 gap-1.5",
            selected === cat.id && "shadow-md"
          )}
        >
          {cat.icon && <cat.icon className="w-4 h-4" />}
          {cat.label}
        </Button>
      ))}
    </div>
  );
}

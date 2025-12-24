import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { NotificationBell } from '@/components/notifications/NotificationBell';

interface MobileHeaderProps {
  title?: string;
  showBack?: boolean;
  showNotifications?: boolean;
}

export function MobileHeader({ title, showNotifications = true }: MobileHeaderProps) {
  const { isAuthenticated } = useAuthStore();
  
  return (
    <header className="sticky top-0 z-40 glass border-b border-border/50">
      <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">S</span>
          </div>
          {!title && (
            <span className="font-bold text-lg text-foreground">Sett</span>
          )}
        </Link>
        
        {title && (
          <h1 className="font-semibold text-foreground absolute left-1/2 -translate-x-1/2">
            {title}
          </h1>
        )}
        
        <div className="flex items-center gap-2">
          {isAuthenticated && showNotifications && <NotificationBell />}
        </div>
      </div>
    </header>
  );
}

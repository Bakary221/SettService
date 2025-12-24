import { Outlet, Navigate } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { useAuthStore } from '@/stores/authStore';

export function AdminLayout() {
  const { isAdminAuthenticated } = useAuthStore();
  
  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        {/* Header fixe avec background blanc */}
        <div className="sticky top-0 z-10 bg-white border-b shadow-sm">
          <div className="p-8 pb-4">
            <h1 className="text-3xl font-bold text-foreground">Administration SETT Services</h1>
            <p className="text-muted-foreground mt-1">
              Gérez vos réservations, agents, clients et services
            </p>
          </div>
        </div>
        <div className="p-8 pt-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

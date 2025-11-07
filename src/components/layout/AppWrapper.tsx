'use client';

import { ReactNode } from 'react';
import { getSettings } from '@/services/settings';
import { useUser } from '@/firebase';
import { isAdmin } from '@/lib/admin';
import { Spinner } from '@/components/ui/spinner';
import { MaintenancePage } from '@/components/layout/MaintenancePage';

export function AppWrapper({
  children,
  settings,
}: {
  children: ReactNode;
  settings: Awaited<ReturnType<typeof getSettings>>;
}) {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Spinner className="h-12 w-12" />
      </div>
    );
  }

  const userIsAdmin = isAdmin(user);

  if (settings.maintenanceMode && !userIsAdmin) {
    return <MaintenancePage settings={settings} />;
  }

  return <>{children}</>;
}
